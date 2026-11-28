import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class GetMatteredApi implements ICredentialType {
	name = 'getMatteredApi';

	displayName = 'GetMattered API';

	icon: Icon = { light: 'file:../icons/getmattered.svg', dark: 'file:../icons/getmattered.dark.svg' };

	documentationUrl = 'https://getmattered.com/docs';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'A GetMattered developer API key. Create one under Developers in your GetMattered dashboard. It starts with gm_live_.',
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

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.getmattered.com/api/v1',
			url: '/developer/balance',
			method: 'GET',
		},
	};
}
