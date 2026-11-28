import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';

export class GetMattered implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'GetMattered',
		name: 'getMattered',
		icon: { light: 'file:../../icons/getmattered.svg', dark: 'file:../../icons/getmattered.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Score resumes, search jobs and list applications with the GetMattered API',
		defaults: {
			name: 'GetMattered',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'getMatteredApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://api.getmattered.com/api/v1',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Application',
						value: 'application',
					},
					{
						name: 'Job',
						value: 'job',
					},
					{
						name: 'Resume',
						value: 'resume',
					},
				],
				default: 'resume',
			},

			// Resume
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['resume'],
					},
				},
				options: [
					{
						name: 'Score',
						value: 'score',
						action: 'Score a resume',
						description:
							'Score a resume for ATS compatibility, against a job posting when you send one. Spends API tokens from your GetMattered API balance.',
						routing: {
							request: {
								method: 'POST',
								url: '/developer/ats-score',
							},
							output: {
								postReceive: [
									{
										type: 'rootProperty',
										properties: {
											property: 'data',
										},
									},
								],
							},
						},
					},
				],
				default: 'score',
			},
			{
				displayName: 'Resume Text',
				name: 'resumeText',
				type: 'string',
				typeOptions: {
					rows: 6,
				},
				required: true,
				default: '',
				description: 'The resume as plain text or Markdown, 50 to 50,000 characters',
				displayOptions: {
					show: {
						resource: ['resume'],
						operation: ['score'],
					},
				},
				routing: {
					send: {
						type: 'body',
						property: 'resumeText',
					},
				},
			},
			{
				displayName: 'Job Description',
				name: 'jobDescription',
				type: 'string',
				typeOptions: {
					rows: 6,
				},
				default: '',
				description:
					'The job posting to score against, 50 to 50,000 characters. Leave it empty for a general ATS score.',
				displayOptions: {
					show: {
						resource: ['resume'],
						operation: ['score'],
					},
				},
				routing: {
					send: {
						type: 'body',
						property: 'jobDescription',
						value: '={{ $value || undefined }}',
					},
				},
			},
			{
				displayName:
					'Each score spends API tokens from your GetMattered API balance. Searching jobs and listing applications are free.',
				name: 'tokenNotice',
				type: 'notice',
				default: '',
				displayOptions: {
					show: {
						resource: ['resume'],
						operation: ['score'],
					},
				},
			},

			// Job
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['job'],
					},
				},
				options: [
					{
						name: 'Search',
						value: 'search',
						action: 'Search jobs',
						description:
							'Search for jobs GetMattered can apply to now, best first, at most 10. Free.',
						routing: {
							request: {
								method: 'GET',
								url: '/developer/jobs/search',
							},
							output: {
								postReceive: [
									{
										type: 'rootProperty',
										properties: {
											property: 'data.jobs',
										},
									},
								],
							},
						},
					},
				],
				default: 'search',
			},
			{
				displayName: 'Job Title',
				name: 'query',
				type: 'string',
				default: '',
				placeholder: 'e.g. Frontend Engineer',
				description:
					'A job title, 2 to 200 characters. Leave it empty to search the titles in your saved preferences.',
				displayOptions: {
					show: {
						resource: ['job'],
						operation: ['search'],
					},
				},
				routing: {
					send: {
						type: 'query',
						property: 'query',
						value: '={{ $value || undefined }}',
					},
				},
			},
			{
				displayName: 'Location',
				name: 'location',
				type: 'string',
				default: '',
				placeholder: 'e.g. Berlin',
				description:
					'A city or country. Leave it empty to search the countries in your saved preferences.',
				displayOptions: {
					show: {
						resource: ['job'],
						operation: ['search'],
					},
				},
				routing: {
					send: {
						type: 'query',
						property: 'location',
						value: '={{ $value || undefined }}',
					},
				},
			},
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: {
					show: {
						resource: ['job'],
						operation: ['search'],
					},
				},
				options: [
					{
						displayName: 'Minimum Yearly Pay (USD)',
						name: 'salaryMin',
						type: 'number',
						typeOptions: {
							minValue: 0,
						},
						default: 0,
						description: 'Lowest yearly pay in US dollars. A job with no stated pay stays in.',
						routing: {
							send: {
								type: 'query',
								property: 'salaryMin',
							},
						},
					},
					{
						displayName: 'Needs Visa Sponsorship',
						name: 'needsVisaSponsorship',
						type: 'boolean',
						default: false,
						description: 'Whether to drop jobs that say they do not sponsor a visa',
						routing: {
							send: {
								type: 'query',
								property: 'needsVisaSponsorship',
								value: '={{ $value ? "true" : "false" }}',
							},
						},
					},
					{
						displayName: 'Posted Within Days',
						name: 'postedWithinDays',
						type: 'number',
						typeOptions: {
							minValue: 1,
							maxValue: 30,
						},
						default: 7,
						description: 'Only jobs posted in the last this many days, 1 to 30',
						routing: {
							send: {
								type: 'query',
								property: 'postedWithinDays',
							},
						},
					},
					{
						displayName: 'Remote Only',
						name: 'remoteOnly',
						type: 'boolean',
						default: false,
						description: 'Whether to keep only remote jobs',
						routing: {
							send: {
								type: 'query',
								property: 'remoteOnly',
								value: '={{ $value ? "true" : "false" }}',
							},
						},
					},
				],
			},

			// Application
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: {
						resource: ['application'],
					},
				},
				options: [
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many applications',
						description: 'List your applications, newest first. Free.',
						routing: {
							request: {
								method: 'GET',
								url: '/developer/applications',
							},
							output: {
								postReceive: [
									{
										type: 'rootProperty',
										properties: {
											property: 'data.applications',
										},
									},
								],
							},
						},
					},
				],
				default: 'getAll',
			},
			{
				displayName: 'Return All',
				name: 'returnAll',
				type: 'boolean',
				default: false,
				description: 'Whether to return all results or only up to a given limit',
				displayOptions: {
					show: {
						resource: ['application'],
						operation: ['getAll'],
					},
				},
				routing: {
					send: {
						paginate: '={{ $value }}',
						type: 'query',
						property: 'limit',
						value: '50',
					},
					operations: {
						pagination: {
							type: 'generic',
							properties: {
								continue: '={{ !!$response.body.data.nextCursor }}',
								request: {
									qs: {
										cursor: '={{ $response.body.data.nextCursor }}',
									},
								},
							},
						},
					},
				},
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: {
					minValue: 1,
					maxValue: 50,
				},
				default: 50,
				description: 'Max number of results to return',
				displayOptions: {
					show: {
						resource: ['application'],
						operation: ['getAll'],
						returnAll: [false],
					},
				},
				routing: {
					send: {
						type: 'query',
						property: 'limit',
					},
					output: {
						maxResults: '={{$value}}',
					},
				},
			},
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'collection',
				placeholder: 'Add Filter',
				default: {},
				displayOptions: {
					show: {
						resource: ['application'],
						operation: ['getAll'],
					},
				},
				options: [
					{
						displayName: 'Started Since',
						name: 'since',
						type: 'dateTime',
						default: '',
						description: 'Only applications started at or after this time',
						routing: {
							send: {
								type: 'query',
								property: 'since',
								value: '={{ new Date($value).toISOString() }}',
							},
						},
					},
					{
						displayName: 'Status',
						name: 'status',
						type: 'options',
						options: [
							{
								name: 'Held',
								value: 'held',
							},
							{
								name: 'Held for Review',
								value: 'held_for_review',
							},
							{
								name: 'In Progress',
								value: 'in_progress',
							},
							{
								name: 'Landed',
								value: 'landed',
								description: 'The employer confirmed the application',
							},
							{
								name: 'Needs You',
								value: 'needs_you',
							},
							{
								name: 'Not Landed',
								value: 'not_landed',
							},
						],
						default: 'in_progress',
						description: 'Only applications in this state',
						routing: {
							send: {
								type: 'query',
								property: 'status',
							},
						},
					},
				],
			},
		],
	};
}
