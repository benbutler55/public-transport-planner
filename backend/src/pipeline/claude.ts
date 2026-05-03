import Anthropic from '@anthropic-ai/sdk'
import type { ClaudeAnalysisInput, ProposedRoute } from '../types/analysis.js'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPT = `You are a public transport planning analyst for the UK. You will be given road network analysis data for a UK location, including high-traffic corridors with poor public transport coverage and areas with coverage gaps.

Your role is to propose realistic, evidence-based new transport routes. Always call the propose_routes tool with your response.

Guidelines:
- Proposals must be grounded in the corridor and gap data provided
- Waypoints must be real coordinates within the analysed area — do not invent locations
- Rationale must reference specific AADF figures and gap distances from the data
- Prefer routes that address both high-traffic corridors and coverage gaps simultaneously
- Consider integration with existing infrastructure (rail stations, bus stops)
- Propose 3–5 routes maximum — quality over quantity`

const proposeRoutesTool: Anthropic.Tool = {
  name: 'propose_routes',
  description: 'Return proposed new transport routes for the analysed UK location',
  input_schema: {
    type: 'object' as const,
    properties: {
      summary: {
        type: 'string',
        description: 'Brief overview of the transport planning challenges identified',
      },
      proposedRoutes: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string', description: 'Human-readable route name, e.g. "Victoria–Piccadilly Express Bus"' },
            type: { type: 'string', enum: ['bus', 'tram', 'cycle', 'rail'] },
            priority: { type: 'string', enum: ['high', 'medium', 'low'] },
            rationale: { type: 'string', description: 'Evidence-based justification referencing AADF and gap data' },
            estimatedRidership: { type: 'string', description: 'Rough daily ridership estimate, e.g. "5,000–8,000 passengers/day"' },
            waypoints: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  lat: { type: 'number' },
                  lon: { type: 'number' },
                  label: { type: 'string' },
                },
                required: ['lat', 'lon'],
              },
              minItems: 2,
            },
            addressesCorridor: { type: 'string', description: 'Corridor ID this route addresses, if applicable' },
            addressesGap: { type: 'string', description: 'Gap ID this route addresses, if applicable' },
          },
          required: ['id', 'name', 'type', 'priority', 'rationale', 'waypoints'],
        },
      },
      coverageImprovementSummary: {
        type: 'string',
        description: 'Summary of expected improvement to public transport coverage',
      },
    },
    required: ['summary', 'proposedRoutes', 'coverageImprovementSummary'],
  },
}

interface ClaudeOutput {
  summary: string
  proposedRoutes: ProposedRoute[]
  coverageImprovementSummary: string
}

export async function proposeRoutes(input: ClaudeAnalysisInput): Promise<ClaudeOutput> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    tools: [proposeRoutesTool],
    tool_choice: { type: 'tool', name: 'propose_routes' },
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [
      {
        role: 'user',
        content: JSON.stringify(input, null, 2),
      },
    ],
  })

  const toolUse = response.content.find(b => b.type === 'tool_use')
  if (!toolUse || toolUse.type !== 'tool_use') {
    throw new Error('Claude did not return a tool use block')
  }

  return toolUse.input as ClaudeOutput
}
