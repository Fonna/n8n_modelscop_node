import { ICredentialType, NodePropertyOptions } from 'n8n-workflow';

export class ModelScopeApi implements ICredentialType {
	name = 'modelScopeApi';
	displayName = 'ModelScope API';
	documentationUrl = 'modelscope';
	properties: NodePropertyOptions[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			default: '',
			description: 'ModelScope API token (starts with ms-)',
			typeOptions: {
				password: true,
			},
		},
	];
}