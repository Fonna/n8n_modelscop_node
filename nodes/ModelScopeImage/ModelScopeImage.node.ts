import {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';

export class ModelScopeImage implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'ModelScope Image',
		name: 'modelScopeImage',
		icon: 'file:modelscope.svg',
		group: ['transform'],
		version: 1,
		description: 'Generate images using ModelScope Qwen model',
		defaults: {
			name: 'ModelScope Image',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'modelScopeApi',
				required: true,
			},
		],
		parameters: [
			{
				displayName: 'Model',
				name: 'model',
				type: 'string',
				default: 'Qwen/Qwen-Image-2512',
				description: 'Model ID on ModelScope',
			},
			{
				displayName: 'Prompt',
				name: 'prompt',
				type: 'string',
				default: '',
				description: 'Text prompt for image generation',
				required: true,
			},
			{
				displayName: 'Negative Prompt',
				name: 'negativePrompt',
				type: 'string',
				default: '',
				description: 'Things to avoid in the generated image',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		try {
			const credentials = await this.getCredentials('modelScopeApi');
			const apiKey = credentials.apiKey as string;

			const model = this.getNodeParameter('model', 0) as string;
			const prompt = this.getNodeParameter('prompt', 0) as string;
			const negativePrompt = this.getNodeParameter('negativePrompt', 0) as string;

			const base_url = 'https://api-inference.modelscope.cn/';

			const common_headers = {
				'Authorization': `Bearer ${apiKey}`,
				'Content-Type': 'application/json',
			};

			// Start image generation
			const response = await this.helpers.request.post(
				`${base_url}v1/images/generations`,
				{
					headers: {
						...common_headers,
						'X-ModelScope-Async-Mode': 'true',
					},
					body: JSON.stringify({
						model,
						prompt,
						negative_prompt: negativePrompt || undefined,
					}),
					json: false,
				}
			);

			const taskData = JSON.parse(response);
			const task_id = taskData.task_id;

			// Poll for completion
			let task_status = 'PENDING';
			let output_images = [];

			while (task_status !== 'SUCCEED' && task_status !== 'FAILED') {
				await new Promise(resolve => setTimeout(resolve, 5000));

				const result = await this.helpers.request.get(
					`${base_url}v1/tasks/${task_id}`,
					{
						headers: {
							...common_headers,
							'X-ModelScope-Task-Type': 'image_generation',
						},
					}
				);

				const data = JSON.parse(result);
				task_status = data.task_status;

				if (task_status === 'SUCCEED') {
					output_images = data.output_images;
				} else if (task_status === 'FAILED') {
					throw new Error(`Image generation failed: ${data.error || 'Unknown error'}`);
				}
			}

			// Download the image
			if (output_images.length > 0) {
				const imageResponse = await this.helpers.request.get(
					output_images[0],
					{
						encoding: null,
						json: false,
					}
				);

				return this.helpers.returnJsonArray([
					{
						json: { status: 'success', task_id },
						binary: {
							image: {
								data: Buffer.from(imageResponse as ArrayBuffer).toString('base64'),
								fileType: 'jpg',
								fileName: `modelscope_image_${task_id}.jpg`,
							},
						},
					},
				]);
			}

			throw new Error('No image URL returned from ModelScope API');
		} catch (error) {
			if (this.continueOnFail()) {
				return [];
			}
			throw error;
		}
	}
}