import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class EvitaMulteApi implements ICredentialType {
	name = 'evitaMulteApi';

	displayName = 'Evita Multe API';

	icon = {
		light: 'file:../nodes/EvitaMulte/evitaMulte.svg',
		dark: 'file:../nodes/EvitaMulte/evitaMulte.dark.svg',
	} as const;

	documentationUrl =
		'https://github.com/gondas33/n8n-nodes-evita-multe?tab=readme-ov-file#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description:
				'Your key from https://api.evita-multe.it/portal: em_live_... for real data, em_test_... for sample data at no cost. Free signup with 20 live credits.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	// GET /v1/account is free: it checks the key without using credits.
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.evita-multe.it/v1',
			url: '/account',
			method: 'GET',
		},
	};
}
