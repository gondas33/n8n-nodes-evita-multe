import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';

const plateOps = ['getInsurance', 'getInspections', 'getVehicle', 'getRoadTax', 'getFullCheck'];

export class EvitaMulte implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Evita Multe',
		name: 'evitaMulte',
		icon: { light: 'file:evitaMulte.svg', dark: 'file:evitaMulte.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle:
			'={{$parameter["operation"] + ($parameter["plate"] ? ": " + $parameter["plate"] : "")}}',
		description:
			'Italian vehicle data by license plate: motor insurance (RCA), inspection history with mileage, Euro class, road tax; technical data by VIN',
		defaults: {
			name: 'Evita Multe',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'evitaMulteApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: 'https://api.evita-multe.it/v1',
			headers: {
				Accept: 'application/json',
				'User-Agent': 'n8n-nodes-evita-multe',
			},
			timeout: 95000,
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Vehicle', value: 'vehicle' },
					{ name: 'Account', value: 'account' },
				],
				default: 'vehicle',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['vehicle'] } },
				options: [
					{
						name: 'Get by VIN',
						value: 'getVin',
						action: 'Get technical data by vin',
						description:
							'Make, model, version, fuel, power, engine size and more from a VIN, Italy and the rest of Europe. 1 credit.',
						routing: {
							request: { method: 'GET', url: '=/veicolo-vin/{{ toPathSegment($parameter.vin) }}' },
						},
					},
					{
						name: 'Get Full Check',
						value: 'getFullCheck',
						action: 'Get a full vehicle check',
						description:
							'Vehicle data, insurance and inspection history in one call (and road tax with a region). At most 3 credits; only modules found are charged.',
						routing: {
							request: {
								method: 'GET',
								url: '=/completo/{{ toPathSegment($parameter.plate) }}',
								qs: { regione: '={{ $parameter.options.region || undefined }}' },
							},
						},
					},
					{
						name: 'Get Inspection History',
						value: 'getInspections',
						action: 'Get the inspection history with mileage',
						description:
							'Inspections (revisione) since June 2018 with date, result and km, next due date, and anomalia_km when the odometer went down. 2 credits.',
						routing: {
							request: { method: 'GET', url: '=/revisione/{{ toPathSegment($parameter.plate) }}' },
						},
					},
					{
						name: 'Get Insurance',
						value: 'getInsurance',
						action: 'Get the motor insurance status',
						description:
							'Motor insurance (RCA) status, insurer, policy number, expiry and end of the grace period. 1 credit.',
						routing: {
							request: {
								method: 'GET',
								url: '=/assicurazione/{{ toPathSegment($parameter.plate) }}',
							},
						},
					},
					{
						name: 'Get Road Tax',
						value: 'getRoadTax',
						action: 'Get the road tax',
						description:
							'Road tax (bollo) amount, period and deadline. Beta: many plates have no data. 1 credit.',
						routing: {
							request: {
								method: 'GET',
								url: '=/bollo/{{ toPathSegment($parameter.plate) }}',
								qs: { regione: '={{ $parameter.options.region || "auto" }}' },
							},
						},
					},
					{
						name: 'Get Vehicle Data',
						value: 'getVehicle',
						action: 'Get vehicle type and euro class',
						description:
							'Vehicle type, Euro emission class, novice-driver eligibility. Make and model only for about 5% of plates. 1 credit.',
						routing: {
							request: { method: 'GET', url: '=/veicolo/{{ toPathSegment($parameter.plate) }}' },
						},
					},
				],
				default: 'getInsurance',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['account'] } },
				options: [
					{
						name: 'Get Balance',
						value: 'getBalance',
						action: 'Get the credit balance',
						description: 'Credit balance, rate limit and last 30 days of usage. Free.',
						routing: { request: { method: 'GET', url: '/account' } },
					},
				],
				default: 'getBalance',
			},
			{
				displayName: 'Plate',
				name: 'plate',
				type: 'string',
				required: true,
				displayOptions: { show: { resource: ['vehicle'], operation: plateOps } },
				default: '',
				placeholder: 'AB123CD',
				description:
					'Italian license plate (car AB123CD, motorcycle AB12345). Spaces and hyphens are ignored.',
			},
			{
				displayName: 'VIN',
				name: 'vin',
				type: 'string',
				required: true,
				displayOptions: { show: { resource: ['vehicle'], operation: ['getVin'] } },
				default: '',
				placeholder: 'ZFA31200000123456',
				description: 'Vehicle identification number, 11-17 characters',
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: { resource: ['vehicle'], operation: ['getRoadTax', 'getFullCheck'] },
				},
				options: [
					{
						displayName: 'Region',
						name: 'region',
						type: 'string',
						default: '',
						placeholder: 'lombardia',
						description:
							'Region where the owner lives (name or ID 1-20), or "auto" to try every region. Road tax: empty means auto. Full check: empty skips road tax.',
					},
				],
			},
		],
	};
}
