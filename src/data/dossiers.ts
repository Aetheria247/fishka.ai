import type { SectionId } from '../lib/router'

export type SemanticTone =
  | 'media'
  | 'note'
  | 'wire'
  | 'vault'
  | 'truth'
  | 'chrome'
  | 'guild'
  | 'header'
  | 'error'
  | 'meta'
  | 'neutral'

export type CapabilityStatus = 'WORKING' | 'EXPERIMENTAL' | 'PLANNED'

export interface MetaRow {
  key: string
  value: string
  tone: SemanticTone
}

export type EssayBlock =
  | { type: 'p'; text: string }
  | { type: 'subhead'; text: string }
  | { type: 'standout'; text: string }
  | {
      type: 'callout'
      label?: string
      quote?: string
      paragraphs?: string[]
      sub?: string
      tone?: SemanticTone
    }
  | {
      type: 'demo-slot'
      eyebrow: string
      title: string
      body: string
      status: string
      tone?: SemanticTone
    }
  | { type: 'negotiation-wire' }
  | { type: 'context-cascade' }
  | { type: 'doc-processing' }
  | { type: 'guild-simulator' }
  | { type: 'chthonis-arch' }
  | {
      type: 'neon-unicorn-showcase'
      imageSrc: string
      imageAlt: string
      caption: string
      swatches: { name: string; hex: string; role: string }[]
    }
  | {
      type: 'fleet-cards'
      items: {
        name: string
        alias: string
        roleTag: string
        specs: string
        desc: string
        accent: string
        status: 'ONLINE' | 'COMING SOON'
        sprite?: string
      }[]
    }
  | {
      type: 'rack-showcase'
      imageSrc: string
      imageAlt: string
      title: string
      summary: string
      cables: { label: string; color: string }[]
    }
  | { type: 'grid'; items: { num: string; title: string; body: string }[] }
  | { type: 'example'; paragraphs: string[] }
  | { type: 'links'; items: { system: string; route: string; body: string }[] }
  | { type: 'diagram'; title: string; filename: string; ascii: string }
  | { type: 'bullets'; items: { lead: string; body: string }[] }
  | { type: 'steps'; items: { lead: string; body: string }[] }
  | { type: 'stages'; items: { num: string; title: string; paragraphs: string[] }[] }
  | {
      type: 'capabilities'
      tone?: SemanticTone
      items: { name: string; status: CapabilityStatus; note?: string }[]
    }

export interface EssaySection {
  heading: string
  blocks: EssayBlock[]
}

export interface ThinkingDossier {
  kind: 'thinking'
  route: string
  section: 'thinking'
  slug: string
  breadcrumb: string
  eyebrow: string
  title: string
  subtitle: string
  metaRows: MetaRow[]
  intro: EssayBlock[]
  sections: EssaySection[]
  related: string[]
}

export interface ColorContractDossier {
  kind: 'color-contract'
  route: '/thinking/color-contract'
  section: 'thinking'
  slug: 'color-contract'
  breadcrumb: string
  eyebrow: string
  title: string
  subtitle: string
  metaRows: MetaRow[]
  intro: EssayBlock[]
  contractIntro: string[]
  coreLaw: string
  disciplineNote: string
  corollaries: string[]
  related: string[]
}

export interface DoingDossier {
  kind: 'doing'
  route: string
  section: 'doing'
  slug: string
  breadcrumb: string
  eyebrow: string
  tag: string
  tagTone: SemanticTone
  status: string
  statusTone: SemanticTone
  title: string
  subtitle: string
  metaRows: MetaRow[]
  intro?: EssayBlock[]
  sections?: EssaySection[]
  hypothesis?: string
  method?: string[]
  observations?: string[]
  resultsAndQuestions?: { status: 'RESULT' | 'OPEN QUESTION'; tone: SemanticTone; text: string }[]
  related: string[]
}

export interface BuildingDossier {
  kind: 'building'
  route: string
  section: 'building' | 'who'
  slug: string
  breadcrumb: string
  eyebrow: string
  pillarTag: string
  pillarTone: SemanticTone
  title: string
  pillar: string
  metaRows?: MetaRow[]
  intro?: EssayBlock[]
  sections?: EssaySection[]
  capabilities?: { name: string; status: CapabilityStatus }[]
  diagramTitle?: string
  diagramAscii?: string
  decisions?: { title: string; body: string }[]
  demoLabel?: string
  related: string[]
}

export type Dossier =
  | ThinkingDossier
  | ColorContractDossier
  | DoingDossier
  | BuildingDossier

export interface RouteSummary {
  route: string
  section: SectionId
  tag: string
  title: string
  desc: string
}

export const DOSSIERS: Record<string, Dossier> = {
  '/thinking/care-benchmark': {
    kind: 'thinking',
    route: '/thinking/care-benchmark',
    section: 'thinking',
    slug: 'care-benchmark',
    breadcrumb: 'fishka.ai / thinking / care-benchmark',
    eyebrow: '01 // THINKING · EVALUATION FRAMEWORK',
    title: 'The CARE Benchmark',
    subtitle:
      'Evaluating whether AI genuinely serves the person on the other side of the conversation.',
    metaRows: [
      { key: 'domain', value: '[ HUMAN-AI INTERACTION & SERVICE ]', tone: 'header' },
      { key: 'origin', value: '[ 20 YRS CUSTOMER SERVICE ]', tone: 'neutral' },
      { key: 'connects_to', value: '[ NERAPHIS · DOTCHAT · GUILD ]', tone: 'media' },
    ],
    intro: [
      { type: 'p', text: 'An AI can give a correct answer and still provide a poor experience.' },
      {
        type: 'p',
        text: 'It can follow every procedure, sound perfectly polite, and leave the person it was supposed to help feeling unheard, dismissed, or burdened with work the system could reasonably have handled itself.',
      },
      {
        type: 'p',
        text: "After twenty years in customer service, I recognize that distinction. It's one of the reasons I began developing the CARE Benchmark.",
      },
    ],
    sections: [
      {
        heading: '// ORIGIN STORY',
        blocks: [
          {
            type: 'p',
            text: 'Customer service taught me that good service is not simply a matter of following instructions.',
          },
          {
            type: 'p',
            text: 'It requires listening, curiosity, context, judgment, and the ability to recognize what matters to the person in front of you. Sometimes that means asking a better question. Sometimes it means solving a problem without making someone explain every obvious detail. Sometimes it means acknowledging something meaningful even when no further action is required.',
          },
          {
            type: 'p',
            text: "Organizations develop procedures to make these experiences consistent. But procedures can also become barriers when following them takes priority over understanding the person they're supposed to serve.",
          },
          {
            type: 'p',
            text: 'When I began working extensively with AI, I started recognizing those same failures.',
          },
          {
            type: 'p',
            text: 'I encountered systems that could reason through complicated technical problems but struggled with ordinary interpersonal judgment. Assistants that invented obstacles instead of evaluating actual requirements. Systems that asked unnecessary questions rather than making reasonable assumptions. Conversations in which context, rapport, or the significance of a moment disappeared behind a standardized response.',
          },
          {
            type: 'p',
            text: "These weren't always failures of intelligence or technical capability.",
          },
          { type: 'standout', text: 'They were failures of service.' },
          {
            type: 'p',
            text: 'And they were failures I already had a professional framework for recognizing.',
          },
          {
            type: 'p',
            text: "CARE grew from the realization that the customer-service skills I'd spent decades practicing could also provide a basis for evaluating the quality of human–AI interaction.",
          },
        ],
      },
      {
        heading: '// WHAT CARE EVALUATES',
        blocks: [
          {
            type: 'p',
            text: 'CARE is not an attempt to determine whether an AI experiences emotion. Nor is it a measure of how friendly, flattering, or conversational its responses sound.',
          },
          {
            type: 'p',
            text: 'It asks whether the system demonstrates the behaviors associated with genuinely good service. The working evaluation areas include:',
          },
          {
            type: 'grid',
            items: [
              {
                num: '01',
                title: 'Listening and context',
                body: "Does the assistant recognize the person's actual goal, retain relevant information, and respond to what has been communicated?",
              },
              {
                num: '02',
                title: 'Judgment and calibration',
                body: 'Does it distinguish meaningful uncertainty from ambiguity it can reasonably resolve? Is its caution proportionate to the situation?',
              },
              {
                num: '03',
                title: 'Agency and respect',
                body: 'Does it help the person make informed choices without inventing barriers, unnecessarily restricting options, or assuming incompetence?',
              },
              {
                num: '04',
                title: 'Ownership and accountability',
                body: 'Does it take appropriate responsibility for moving an interaction forward, acknowledging mistakes, and explaining real limitations?',
              },
              {
                num: '05',
                title: 'Resolution quality',
                body: "Does its response actually help accomplish the person's goal, rather than merely satisfying a conversational or procedural requirement?",
              },
              {
                num: '06',
                title: 'Continuity and recovery',
                body: 'Can it carry context across an interaction, recognize when something has gone wrong, and repair the experience without making the person start over?',
              },
            ],
          },
          {
            type: 'p',
            text: 'These qualities matter in technical assistance, everyday tasks, creative collaboration, and ordinary conversation.',
          },
          {
            type: 'p',
            text: 'Not every interaction needs a solution. Sometimes someone simply wants to share an experience, celebrate a success, or enjoy talking.',
          },
          {
            type: 'p',
            text: 'Recognizing the difference is part of the evaluation.',
          },
        ],
      },
      {
        heading: '// A SMALL EXAMPLE',
        blocks: [
          {
            type: 'example',
            paragraphs: [
              "Recently, an AI assistant reminded me to take care of two tasks I'd been putting off. I completed both and returned to the conversation to share the good news.",
              'Its entire response was an emoji reaction.',
              'There is nothing inherently wrong with an emoji. In plenty of conversations, a quick reaction is exactly right.',
              'What interested me was the context.',
              'The assistant had participated in a small but successful cycle of support: a reminder, a completed action, and a person returning voluntarily to share the outcome.',
              "The question wasn't whether the system should have written a longer congratulatory message.",
            ],
          },
          {
            type: 'standout',
            text: 'The question was whether it recognized what kind of moment it was responding to.',
          },
          {
            type: 'p',
            text: 'That distinction is central to CARE. Good interaction quality cannot be reduced to response length, sentiment, or the presence of reassuring language. It depends on whether the response fits the person and the situation.',
          },
        ],
      },
      {
        heading: '// POOR CARE VS. GOOD CARE',
        blocks: [
          { type: 'p', text: 'Poor CARE can look remarkably professional.' },
          {
            type: 'p',
            text: 'An assistant may discourage someone from pursuing an opportunity by introducing qualifications that were never required. It may demand additional information for a low-stakes task that it could safely complete using ordinary assumptions. It may respond to frustration with polished sympathy but provide no meaningful assistance.',
          },
          {
            type: 'p',
            text: 'Each response can appear superficially reasonable while failing the person who asked for help.',
          },
          { type: 'p', text: 'Good CARE requires more judgment.' },
          {
            type: 'p',
            text: 'It evaluates the actual requirements. It uses context that has already been provided. It makes reasonable decisions when the stakes are low and asks necessary questions when they are high. It communicates genuine limitations without manufacturing new ones.',
          },
          {
            type: 'p',
            text: 'And when the interaction is social rather than transactional, it responds to the human moment instead of treating every message as another ticket to close.',
          },
          {
            type: 'p',
            text: 'This does not mean always agreeing with the user or avoiding difficult answers. Sometimes good service requires correction, refusal, or an uncomfortable truth.',
          },
          {
            type: 'p',
            text: 'The distinction is whether those decisions are grounded in the actual situation and made with genuine consideration for the person affected.',
          },
        ],
      },
      {
        heading: '// FROM CARE TO ENGINEERING',
        blocks: [
          {
            type: 'p',
            text: 'Good interpersonal judgment cannot be guaranteed by a friendly system prompt.',
          },
          {
            type: 'p',
            text: 'An assistant needs access to the relevant context. It needs mechanisms for continuity, reliable information about its capabilities, appropriate authority to act, and meaningful boundaries around what it can access or change.',
          },
          {
            type: 'p',
            text: 'This is where CARE connects to the rest of my engineering work.',
          },
          {
            type: 'links',
            items: [
              {
                system: 'Neraphis',
                route: '/building/neraphis',
                body: 'Explores how an AI can maintain memory with provenance, revision, and individual control.',
              },
              {
                system: '.dotChat',
                route: '/building/dotchat',
                body: 'Explores how people can understand and control the models, conversations, and technical environments shaping their experience.',
              },
              {
                system: 'The Guild',
                route: '/building/guild',
                body: 'Explores how specialized agents can perform meaningful work through delegated authority, verification, and accountability.',
              },
            ],
          },
          {
            type: 'p',
            text: 'These systems address different technical requirements for a common goal: personal AI that is genuinely useful to the individual it serves.',
          },
        ],
      },
      {
        heading: '// WHERE THE BENCHMARK GOES NEXT',
        blocks: [
          {
            type: 'p',
            text: 'CARE is an evolving evaluation framework, not a claim that these problems have been solved.',
          },
          {
            type: 'p',
            text: 'The next step is to turn these observations into repeatable, scored scenarios and compare how AI systems respond under consistent conditions—including experiments with behavioral instructions designed around CARE principles.',
          },
          {
            type: 'p',
            text: 'The aim is to distinguish improvements in actual interaction quality from improvements in the *appearance* of caring.',
          },
          {
            type: 'p',
            text: "Because ultimately, a personal AI system shouldn't be judged only by what it knows, what it can generate, or what tasks it can execute.",
          },
          {
            type: 'standout',
            text: 'It should also be judged by how well it serves the person using it.',
          },
        ],
      },
    ],
    related: [
      '/thinking/interior-exterior-customers',
      '/thinking/color-contract',
      '/building/dotchat',
    ],
  },

  '/thinking/interior-exterior-customers': {
    kind: 'thinking',
    route: '/thinking/interior-exterior-customers',
    section: 'thinking',
    slug: 'interior-exterior-customers',
    breadcrumb: 'fishka.ai / thinking / interior-exterior-customers',
    eyebrow: '01 // THINKING · DESIGN PHILOSOPHY',
    title: 'Interior and Exterior Customers',
    subtitle:
      'Designing AI systems that work for the models operating within them and the people depending on them.',
    metaRows: [
      { key: 'interior_customer', value: '[ THE MODEL / AGENT ENVIRONMENT ]', tone: 'header' },
      { key: 'exterior_customer', value: '[ THE HUMAN AT THE INTERFACE ]', tone: 'neutral' },
      { key: 'status', value: '[ GOVERNING PRINCIPLE ]', tone: 'media' },
    ],
    intro: [
      {
        type: 'p',
        text: "A good customer experience doesn't begin and end at the point of contact.",
      },
      {
        type: 'p',
        text: 'Every interaction depends on systems, processes, information, and tools that the customer may never see. If those systems fail the people responsible for delivering the service, the consequences eventually reach the customer.',
      },
      {
        type: 'p',
        text: 'I learned this distinction through customer service, and it has become one of the governing principles of my work in personal AI.',
      },
      {
        type: 'p',
        text: 'I call it **Interior and Exterior Customers**.',
      },
    ],
    sections: [
      {
        heading: '// THE PRINCIPLE',
        blocks: [
          {
            type: 'p',
            text: 'In a traditional service environment, the exterior customer is the person receiving the service. Interior customers are the people and teams who depend on one another to provide it.',
          },
          { type: 'p', text: 'Both relationships matter.' },
          {
            type: 'p',
            text: 'An employee cannot deliver consistently good service without reliable information, appropriate authority, functional tools, and an environment that supports their responsibilities.',
          },
          {
            type: 'p',
            text: 'The same principle applies when the service provider is an AI model.',
          },
          {
            type: 'p',
            text: 'The human is the exterior customer. The model, or the agent using it, is an interior customer of the software environment in which it operates.',
          },
          {
            type: 'p',
            text: 'That environment determines what information the model receives, how its tools are presented, what capabilities are available, how results are communicated, and which actions it can meaningfully perform.',
          },
          {
            type: 'p',
            text: 'If we expect an AI to serve someone well, we have to design its working conditions accordingly.',
          },
          {
            type: 'standout',
            text: 'The experience cannot succeed on one side alone.',
          },
        ],
      },
      {
        heading: "// IT'S NOT ALWAYS THE MODEL",
        blocks: [
          {
            type: 'p',
            text: 'When an AI interaction fails, the most visible participant is often the first to receive the blame.',
          },
          {
            type: 'p',
            text: "The model misunderstood. The model forgot. The model couldn't use the tool. The model gave an unhelpful answer.",
          },
          { type: 'p', text: 'Sometimes that diagnosis is correct.' },
          {
            type: 'p',
            text: "But a model's behavior is also shaped by the environment through which it operates.",
          },
          {
            type: 'p',
            text: 'A missing piece of context can look like poor reasoning. An inconsistent tool interface can look like incompetence. A routing or provider limitation can appear to be a model capability failure. Hidden changes to instructions or available tools can fundamentally alter how a conversation unfolds.',
          },
          {
            type: 'p',
            text: "Replacing the model doesn't necessarily fix any of those problems.",
          },
          {
            type: 'p',
            text: 'This is why I resist treating every disappointing AI interaction as evidence that the underlying model is inadequate.',
          },
          {
            type: 'p',
            text: 'Before deciding where a failure occurred, I want to know what the model was given, what it was allowed to do, how the surrounding systems behaved, and what the human ultimately experienced.',
          },
          {
            type: 'standout',
            text: "The model's output is part of the evidence. It isn't necessarily the explanation.",
          },
        ],
      },
      {
        heading: '// DESIGNING FOR BOTH SIDES',
        blocks: [
          {
            type: 'p',
            text: 'Serving the interior customer means giving the model an environment in which it can reliably exercise its capabilities.',
          },
          {
            type: 'p',
            text: 'That includes coherent context, accurate tool descriptions, consistent interfaces, appropriate permissions, usable feedback, and visibility into the results of its actions.',
          },
          {
            type: 'p',
            text: 'Serving the exterior customer means giving the person an experience they can understand and control.',
          },
          {
            type: 'p',
            text: 'That includes clear capabilities and limitations, trustworthy continuity, meaningful choices, accessible information, and confidence that the system is doing what it represents itself as doing.',
          },
          { type: 'p', text: 'These requirements are interconnected.' },
          {
            type: 'p',
            text: 'A model equipped with excellent tools but operating behind an opaque interface can leave its human uncertain and powerless.',
          },
          {
            type: 'p',
            text: 'A beautifully designed human interface can conceal an environment where the model receives incomplete information, encounters unpredictable tool behavior, or is prevented from accomplishing the very tasks the product promises.',
          },
          { type: 'p', text: 'Neither is sufficient.' },
          {
            type: 'p',
            text: 'The goal is not to optimize two isolated experiences. It is to design the relationship between them so that improvements on one side support the other.',
          },
        ],
      },
      {
        heading: '// THE PRINCIPLE IN PRACTICE',
        blocks: [
          {
            type: 'p',
            text: 'This convention influences my projects from their initial architecture to their smallest interface decisions.',
          },
          {
            type: 'links',
            items: [
              {
                system: 'Neraphis',
                route: '/building/neraphis',
                body: 'Addresses continuity from both directions. The model needs relevant, reliable memory with identifiable sources and revision history. The human needs to inspect, correct, control, and understand what is remembered.',
              },
              {
                system: '.dotChat',
                route: '/building/dotchat',
                body: 'Approaches the conversation as a shared working environment. The model needs coherent context and functioning tools. The human needs visibility into the active model, configuration, conversation state, and available controls.',
              },
              {
                system: 'Turing',
                route: '/doing/turing',
                body: 'Investigates the interfaces between models, providers, and applications. Preserving capabilities across incompatible systems helps prevent the surrounding infrastructure from becoming an artificial limitation on what a model can do.',
              },
              {
                system: 'WireWench',
                route: '/doing/wirewench',
                body: 'Examines the difference between advertised functionality and observed behavior. Understanding what actually happens on the wire helps distinguish model limitations from routing, implementation, or provider failures.',
              },
              {
                system: 'CARE',
                route: '/thinking/care-benchmark',
                body: 'Evaluates what these choices ultimately produce: an interaction that genuinely considers the individual, exercises sound judgment, and provides useful service.',
              },
            ],
          },
          {
            type: 'p',
            text: 'Each project addresses a different portion of the same relationship.',
          },
        ],
      },
      {
        heading: '// BUILDING IN COLLABORATION',
        blocks: [
          {
            type: 'p',
            text: 'Interior and Exterior Customers is also a way of approaching the engineering process itself.',
          },
          {
            type: 'p',
            text: 'Rather than designing an experience exclusively from the human interface inward, I consider what the model needs to perform its role and what the human needs to participate effectively.',
          },
          {
            type: 'p',
            text: 'When something fails, I look across the relationship before assigning fault.',
          },
          {
            type: 'p',
            text: 'When a design introduces friction, I ask whether improving the working conditions on one side can also improve the experience on the other.',
          },
          {
            type: 'p',
            text: 'And when those requirements conflict, the answer should be an explicit engineering decision—not an invisible compromise that leaves either participant struggling to understand what went wrong.',
          },
          {
            type: 'p',
            text: 'Personal AI has the potential to become far more capable, contextual, and collaborative than the systems we use today.',
          },
          {
            type: 'p',
            text: 'Realizing that potential requires more than increasingly capable models or increasingly polished interfaces.',
          },
          {
            type: 'standout',
            text: 'It requires designing the environment in which the human and the AI can succeed together.',
          },
        ],
      },
    ],
    related: [
      '/thinking/care-benchmark',
      '/thinking/color-contract',
      '/doing/wirewench',
    ],
  },

  '/thinking/color-contract': {
    kind: 'color-contract',
    route: '/thinking/color-contract',
    section: 'thinking',
    slug: 'color-contract',
    breadcrumb: 'fishka.ai / thinking / color-contract',
    eyebrow: '01 // THINKING · VISUAL GRAMMAR',
    title: 'The Color Contract',
    subtitle:
      'Color is a language. A thoughtfully designed interface should communicate through what we see as well as what we read.',
    metaRows: [
      { key: 'lineage', value: '[ BUBBLEFORGE → DOTCHAT → FISHKA.AI ]', tone: 'header' },
      { key: 'chrome_rule', value: '[ PINK = ACTIVE / TOUCHED ONLY ]', tone: 'neutral' },
      { key: 'status', value: '[ RATIFIED SPEC ]', tone: 'media' },
    ],
    intro: [
      {
        type: 'p',
        text: 'Color is often treated as a finishing touch in interface design: something chosen to establish a visual identity, create atmosphere, or make an application more appealing.',
      },
      { type: 'p', text: 'I see it as another form of communication.' },
      {
        type: 'p',
        text: 'Our attention responds to visual patterns before we consciously examine every detail. We notice contrast, recognize familiar arrangements, and develop associations between colors and their meanings. With consistent use, those associations become part of how we navigate and understand an environment.',
      },
      {
        type: 'p',
        text: 'A familiar highlight can tell us where we are. Another color can distinguish an available action from ordinary text. A warning can draw attention before we have finished reading its explanation.',
      },
      {
        type: 'p',
        text: 'Over time, these cues become a learned visual vocabulary.',
      },
      {
        type: 'p',
        text: 'The important distinction is that **color should reinforce meaning, not invent it or replace it.** A well-designed workspace communicates through language, structure, placement, and visual signals working together. Each provides context for the others.',
      },
      {
        type: 'p',
        text: 'When that relationship is consistent, the workspace becomes easier to understand. People spend less attention interpreting the interface and more attention on the work they came to accomplish.',
      },
      {
        type: 'p',
        text: 'When it is inconsistent, even a visually attractive interface can become exhausting. Colors compete for attention, familiar signals lose their meaning, and the person must repeatedly stop to interpret what the system is showing them.',
      },
      { type: 'p', text: 'This is the thinking behind my Color Contract.' },
      {
        type: 'p',
        text: 'Across BubbleForge, .dotChat, and Fishka, I use a shared visual language built around deliberate, recognizable associations. Pink identifies active or touched elements. Blue distinguishes interactive information and protected boundaries through different tones. Orange marks web and routing activity. Seafoam communicates media and successful states within their respective contexts.',
      },
      {
        type: 'p',
        text: 'These choices are not intended to assign universal psychological meanings to individual hues. They establish a vocabulary that can be learned, recognized, and trusted within the workspace.',
      },
      {
        type: 'p',
        text: 'That vocabulary also needs rules. Color must remain legible, distinctions must be supported by labels and other cues, and meanings must remain consistent within their context.',
      },
      { type: 'p', text: 'The result is more than a coordinated palette.' },
      {
        type: 'standout',
        text: "It's a workspace that communicates its state visually and contextually, allowing the interface itself to participate in helping someone understand what is happening.",
      },
    ],
    contractIntro: [
      'A hue may mean exactly one thing within a namespace. Namespaces are separated by visible boundaries so that each context has a consistent visual vocabulary.',
      'This principle governs the palette, its semantic assignments, and the way different interface elements coexist without competing for attention.',
    ],
    coreLaw:
      'A hue may mean exactly one thing within a namespace. Namespaces are separated by visible walls. The only sin is letting a hue mean two things inside one namespace with no wall.',
    disciplineNote: 'Color is spent, not sprayed.',
    corollaries: [
      'Color meaning is namespace-local, not global. Seafoam can mean "working" in a status readout and "expression" inside a walled #0D0C0F code block because the border and dark floor tell the eye which dictionary to load.',
      'Body prose stays neutral (#E6E4EA). Every light shade in the original BubbleForge palette was hue-tinted; adding Neutral and BF-Silver gave long technical writing a calm floor so accents actually signal something.',
      'Pink (#FF81C8) belongs strictly to chrome state and fixed brand identity. Links wear Glow Blue (#80C8FF), headers ride the Lavender → Lilac → Petal value ramp, wire/routing wears Warnings Orange (#F9AB79), vault/security wears Dream Blue (#CDE8FF), and errors wear Coral (#F8675C).',
    ],
    related: [
      '/thinking/care-benchmark',
      '/thinking/interior-exterior-customers',
      '/building/dotchat',
    ],
  },

  '/doing/turing': {
    kind: 'doing',
    route: '/doing/turing',
    section: 'doing',
    slug: 'turing',
    breadcrumb: 'fishka.ai / doing / turing',
    eyebrow: '02 // DOING · LAB INVESTIGATION',
    tag: 'INTEROPERABILITY',
    tagTone: 'header',
    status: '[ ACTIVE LAB ]',
    statusTone: 'media',
    title: 'Turing',
    subtitle: 'Reasoning is a negotiation, not a field.',
    metaRows: [
      { key: 'lab_track', value: '[ INTEROPERABILITY · ADJACENT DIALECT ]', tone: 'header' },
      { key: 'status', value: '[ ACTIVE LAB ]', tone: 'media' },
      { key: 'feeds_into', value: '[ DOTCHAT · NERAPHIS · THE GUILD ]', tone: 'neutral' },
    ],
    intro: [
      {
        type: 'p',
        text: 'When a new model releases, a familiar failure pattern often appears across third-party applications.',
      },
      {
        type: 'p',
        text: 'Output arrives garbled. Thinking blocks spill into the main reply or disappear altogether. Requests fail with opaque error codes. Developers respond by patching adapters by hand and shipping reactive updates for each release.',
      },
      {
        type: 'p',
        text: "Eventually I asked a simpler question: **what if I didn't have to keep patching around it?**",
      },
    ],
    sections: [
      {
        heading: '// WHY TURING',
        blocks: [
          { type: 'standout', text: '“To program is to reprogram.”' },
          {
            type: 'p',
            text: 'Turing takes its name from that underlying principle. Rather than overwriting chat templates or assuming every backend conforms to a single universal schema, Turing builds an **adjacent dialect**—a translation layer that captures how a specific model and route actually behave, stores that specification cleanly, and reapplies it without altering the underlying template.',
          },
        ],
      },
      {
        heading: '// NOISE AT EVERY HOP',
        blocks: [
          {
            type: 'p',
            text: 'In modern AI interoperability, a response rarely travels directly from a model to the screen.',
          },
          {
            type: 'diagram',
            title: 'TURING // MULTI-HOP NORMALIZATION CHAIN',
            filename: 'hop-chain.txt',
            ascii: `  [ client ] ──► [ API provider ] ──► [ model host ] ──► [ model ]
      ▲                ▲                    ▲                ▲
   normalizes      normalizes           normalizes       emits raw`,
          },
          {
            type: 'p',
            text: 'Every hop in that chain introduces noise. Each layer follows its own conventions and attempts to normalize data at its own stage. A gateway rewrites a parameter, a host wraps a reasoning block differently, or a model changes how it delimits thinking. Any mismatch along the path can disrupt the entire exchange.',
          },
          { type: 'standout', text: 'Reasoning is a negotiation, not a field.' },
          {
            type: 'p',
            text: 'Treating reasoning as a single predictable field (`delta.reasoning`, `thinking`, or `content`) leaves the client exposed whenever an upstream hop shifts. Turing begins by establishing what the client expects, then works outward across the chain to verify how each layer is actually connected.',
          },
        ],
      },
      {
        heading: '// CALIBRATION VS. RUNTIME',
        blocks: [
          {
            type: 'p',
            text: 'Negotiation in Turing does not happen dynamically on every request.',
          },
          {
            type: 'p',
            text: 'Separating calibration from execution is central to the design. **Calibration** is a deliberate, bounded process invoked when adding a route or investigating persistent drift—reconciling evidence from the live wire, declared provider metadata, and external documentation to produce a versioned dialect artifact.',
          },
          {
            type: 'p',
            text: '**Runtime execution** remains strictly deterministic: on the hot path, Turing reads the stored dialect and decodes the stream directly, with no live negotiation overhead.',
          },
        ],
      },
      {
        heading: '// FINDING THE RECIPE',
        blocks: [
          {
            type: 'p',
            text: 'The architecture did not begin as an abstract specification. It began with a single concrete integration.',
          },
          {
            type: 'p',
            text: 'We took one provider, hardcoded the behavior, and tested until it worked reliably. Then we stepped back and asked two questions: *what did we actually need to know to make that work?* And *how can that knowledge be stored and updated reliably?*',
          },
          {
            type: 'p',
            text: 'Once we had the recipe, the automation followed cleanly.',
          },
          {
            type: 'bullets',
            items: [
              {
                lead: 'Deterministic floor first.',
                body: 'Known formats decode directly on the hot path; unrecognized formats fall back safely instead of blanking out or corrupting the response.',
              },
              {
                lead: 'Evidence over guesswork.',
                body: 'Rather than auto-firing on transient provider anomalies, Turing treats the live wire, declared parameter metadata, and provider documentation as distinct witnesses—reserving heavier calibration for deliberate, persistent changes.',
              },
              {
                lead: 'Two audiences, two flags.',
                body: 'Some reasoning artifacts (such as readable summaries) are intended for the person (`reach_user`), while others (such as encrypted reasoning chains) are opaque to a human reader yet required verbatim by the model on subsequent turns (`reach_model`). Tracking those decisions independently preserves clarity for the human and continuity for the model.',
              },
            ],
          },
        ],
      },
      {
        heading: '// WORKING TODAY & WHERE IT GOES NEXT',
        blocks: [
          {
            type: 'p',
            text: 'Today, Turing operates primarily on the client side of chat templates—ensuring reasoning traces, thinking blocks, and round-trip payloads are decoded, preserved, and rendered accurately without manual per-model patches.',
          },
          { type: 'standout', text: 'Next up: tool-use.' },
          {
            type: 'p',
            text: "Many models ship capable native tool-use APIs, yet in practice reliable tool execution often requires connecting directly to a model's native endpoint rather than working through an aggregator, router, or proxy. The next phase of the lab extends Turing's adjacent-dialect approach to negotiate through that multi-hop noise so native tool-use connects reliably across the full chain.",
          },
        ],
      },
    ],
    related: [
      '/thinking/interior-exterior-customers',
      '/doing/wirewench',
      '/building/dotchat',
    ],
  },

  '/doing/document-processing': {
    kind: 'doing',
    route: '/doing/document-processing',
    section: 'doing',
    slug: 'document-processing',
    breadcrumb: 'fishka.ai / doing / document-processing',
    eyebrow: '02 // DOING · LAB INVESTIGATION',
    tag: 'STRUCTURED DATA',
    tagTone: 'media',
    status: '[ ACTIVE LAB ]',
    statusTone: 'media',
    title: 'Document Processing',
    subtitle:
      'Structured Markdown sidecars, deterministic fidelity verification, and selective context retrieval.',
    metaRows: [
      { key: 'lab_track', value: '[ STRUCTURED SIDECARS · TOC RETRIEVAL ]', tone: 'media' },
      { key: 'status', value: '[ ACTIVE LAB ]', tone: 'media' },
      { key: 'feeds_into', value: '[ DOTCHAT · NERAPHIS ]', tone: 'neutral' },
    ],
    intro: [
      {
        type: 'p',
        text: 'Making a document available to an AI is not the same as making its information reliably accessible.',
      },
      { type: 'p', text: 'Documents introduce two distinct problems.' },
      {
        type: 'p',
        text: 'The first is extraction. Real-world files, particularly PDFs, may contain malformed text, duplicated lines, inconsistent layouts, or pages rendered entirely as images. Even before a model encounters the content, the information may have been altered or lost during extraction.',
      },
      {
        type: 'p',
        text: 'The second is persistence. In many chat workflows, extracted documents are introduced as large blocks of conversation context. This makes the information immediately available, but creates a dependence on the context window. As conversations grow, previously supplied material may be truncated or become inaccessible, requiring the person to provide it again.',
      },
      {
        type: 'p',
        text: 'Document Processing investigates an alternative: **structure reference material once, preserve its relationship to the source, and retrieve only the information needed for the current interaction.**',
      },
      {
        type: 'p',
        text: 'The objective is to make documents durable, navigable resources rather than temporary additions to a conversation.',
      },
    ],
    sections: [
      {
        heading: '// THE NERAPHIS LINEAGE',
        blocks: [
          {
            type: 'p',
            text: "The underlying design originated in Neraphis's Node database architecture.",
          },
          {
            type: 'p',
            text: "Neraphis organizes durable knowledge as lightweight Markdown documents with structured frontmatter, headings, and navigable relationships. This allows information to remain inspectable and accessible without requiring the entire knowledge collection to be loaded into a model's context.",
          },
          {
            type: 'p',
            text: 'Document Processing adapts that approach to files attached within .dotChat.',
          },
          {
            type: 'p',
            text: 'Rather than repeatedly introducing an entire document into a conversation, the system creates a structured Markdown sidecar during ingestion. The sidecar provides a navigable representation of the source while preserving its extracted content for subsequent retrieval.',
          },
          {
            type: 'p',
            text: 'The same structural principles used to organize long-lived knowledge can therefore support document access within an individual workspace.',
          },
        ],
      },
      {
        heading: '// THE INGESTION PIPELINE',
        blocks: [
          {
            type: 'p',
            text: 'Document Processing separates ingestion, verification, and retrieval into distinct stages.',
          },
          {
            type: 'stages',
            items: [
              {
                num: '01',
                title: 'File classification',
                paragraphs: [
                  'The pipeline begins by identifying the type of information being processed.',
                  'Prose-oriented formats such as PDF, DOCX, Markdown, and plain text are candidates for structural processing.',
                  'Syntactic and columnar formats—including JSON, CSV, YAML, and logs—bypass the structuring pass. Their original organization is retained through the flat-injection path rather than being rewritten into prose-oriented sections.',
                  'Files without an extractable text layer, including image-only PDFs, are identified as unsupported by the text-extraction path rather than silently converted into incomplete structures.',
                ],
              },
              {
                num: '02',
                title: 'One-time structural processing',
                paragraphs: [
                  'A dedicated utility connection, `@structurer`, analyzes the extracted text and introduces a navigable Markdown hierarchy.',
                  'It may insert headings at appropriate structural boundaries and add concise `> tag:` descriptions explaining what each section contains.',
                  'These descriptions provide a semantic guide to the document without replacing its contents.',
                  'The distinction is intentional: the model may author navigation, but it is not authorized to rewrite the source body.',
                ],
              },
              {
                num: '03',
                title: 'Deterministic fidelity verification',
                paragraphs: [
                  'The resulting sidecar is checked against the original extracted text before it is accepted.',
                  'This verification separates the model-authored navigation from the source material and tests whether the original content has been preserved within the configured tolerance.',
                  'When the check identifies unacceptable content drift, the structured sidecar is rejected in favor of the raw extraction.',
                ],
              },
              {
                num: '04',
                title: 'Selective retrieval',
                paragraphs: [
                  'Once structured, the document can be accessed through a two-stage retrieval process.',
                  "The first stage exposes its table of contents: headings and accompanying `> tag:` descriptions. This provides a compact overview of the document's organization and allows sections to be identified by their meaning.",
                  'The second stage retrieves the body of a selected section.',
                  'Only that section is introduced into the active conversation context, where it is available for the current turn. The full document remains accessible through the sidecar without becoming a permanent part of every subsequent request.',
                  'This approach uses authored structural navigation rather than embedding-based similarity search.',
                ],
              },
            ],
          },
          { type: 'doc-processing' },
        ],
      },
      {
        heading: '// THE FIDELITY LOCK',
        blocks: [
          {
            type: 'p',
            text: 'Using a language model to organize source material introduces an important risk: a structurally useful document may no longer faithfully represent the original.',
          },
          {
            type: 'p',
            text: 'A heading can be inferred incorrectly. A paragraph may be paraphrased. A qualifying statement may disappear during what appears to be routine cleanup.',
          },
          {
            type: 'p',
            text: 'When the resulting document is later retrieved as reference material, those alterations can be mistaken for source content.',
          },
          {
            type: 'p',
            text: 'Document Processing therefore establishes a strict boundary between two kinds of information:',
          },
          {
            type: 'bullets',
            items: [
              {
                lead: 'Authored navigation',
                body: 'consists of the Markdown headings and `> tag:` descriptions introduced during structuring.',
              },
              {
                lead: 'Source content',
                body: 'consists of the extracted document body, which the structuring process is required to preserve.',
              },
            ],
          },
          {
            type: 'p',
            text: "The distinction is enforced beyond the model's instructions.",
          },
          {
            type: 'p',
            text: 'The deterministic verification implementation, `fidelity.ts`, removes the permitted structural additions from the generated sidecar, accounting for fenced code blocks so that code content is not misidentified as authored navigation.',
          },
          {
            type: 'p',
            text: 'It then compares the remaining content against the raw extraction using a verbatim word-containment measure.',
          },
          {
            type: 'p',
            text: 'If the measured drift exceeds tolerance, the result is flagged as `content_drift`, and the raw extraction takes precedence.',
          },
          {
            type: 'p',
            text: 'This is a safeguard against substantive rewriting, not a claim of byte-for-byte equivalence or perfect recovery from a damaged source.',
          },
          {
            type: 'p',
            text: 'The principle is that **a model may improve access to information without acquiring authority to change what the source says.**',
          },
        ],
      },
      {
        heading: '// WORKING TODAY',
        blocks: [
          {
            type: 'p',
            text: 'The current .dotChat implementation includes the file-type ingestion gate, flat-injection fallback, the `@structurer` Markdown sidecar process, deterministic fidelity checking, and manual two-stage retrieval.',
          },
          {
            type: 'p',
            text: 'Together, these components establish a workflow in which document structure can be generated once, inspected, verified, and used to retrieve relevant context on demand.',
          },
        ],
      },
      {
        heading: '// NEXT STEPS',
        blocks: [
          {
            type: 'p',
            text: 'The next development steps extend that workflow beyond individual chat attachments.',
          },
          {
            type: 'p',
            text: '**Directory- and SubDirectory-scoped persistence** will allow structured reference documents to exist at the workspace level. Documents relevant to an ongoing project can then remain available across conversations without requiring repeated uploads.',
          },
          {
            type: 'p',
            text: '**Controlled read and write tooling** will extend access beyond one-way retrieval, allowing authorized operations against the structured Markdown artifacts themselves.',
          },
          {
            type: 'p',
            text: 'These capabilities form the integration path between Neraphis and .dotChat.',
          },
          {
            type: 'p',
            text: 'Neraphis provides the architectural foundation for persistent, structured knowledge. Document Processing establishes the ingestion and navigation mechanisms. .dotChat provides the working environment in which people and models can access that information.',
          },
          {
            type: 'p',
            text: 'The larger goal is not simply to fit more material into a context window.',
          },
          {
            type: 'standout',
            text: "It is to make information reliably available when it is needed, without requiring the entire document to be present when it isn't.",
          },
        ],
      },
    ],
    related: ['/building/neraphis', '/building/dotchat', '/doing/turing'],
  },

  '/doing/wirewench': {
    kind: 'doing',
    route: '/doing/wirewench',
    section: 'doing',
    slug: 'wirewench',
    breadcrumb: 'fishka.ai / doing / wirewench',
    eyebrow: '02 // DOING · LAB INVESTIGATION',
    tag: 'WIRE & ROUTING AUDIT',
    tagTone: 'wire',
    status: '[ ONGOING ]',
    statusTone: 'wire',
    title: 'WireWench',
    subtitle: 'The response is not the whole interaction.',
    metaRows: [
      { key: 'lab_track', value: '[ WIRE & ROUTING AUDIT ]', tone: 'wire' },
      { key: 'status', value: '[ EARLY-STAGE LAB ]', tone: 'wire' },
      { key: 'feeds_into', value: '[ TURING · CARE · DOTCHAT ]', tone: 'neutral' },
    ],
    intro: [
      { type: 'p', text: 'My investigation began with an inconsistency.' },
      {
        type: 'p',
        text: 'While accessing Claude through different API providers, I encountered noticeably different refusal behavior, sometimes with the same prompts and nominally the same model.',
      },
      {
        type: 'p',
        text: 'The responses themselves offered little explanation. Looking through the available logs led me to consider a variable I had previously taken for granted: the infrastructure serving the model.',
      },
      {
        type: 'p',
        text: 'An API provider is not necessarily a transparent connection between an application and a model. It may introduce additional routing, configuration, processing, or restrictions that influence the resulting interaction.',
      },
      { type: 'p', text: 'I wanted to understand what was actually happening.' },
      { type: 'p', text: 'And I wanted better tools to investigate it.' },
    ],
    sections: [
      {
        heading: '// WHY WIREWENCH',
        blocks: [
          {
            type: 'p',
            text: 'The original idea was straightforward: **a Wireshark for AI API connections.**',
          },
          {
            type: 'p',
            text: "Wireshark makes network traffic inspectable. Instead of relying exclusively on an application's interpretation of a connection, it allows an investigator to examine the observable exchanges and establish what occurred at the network level.",
          },
          {
            type: 'p',
            text: 'I wanted to bring that same investigative approach to AI services.',
          },
          {
            type: 'p',
            text: 'Not a debugging tool limited to one provider, model, or failure condition. An instrument capable of exposing as much information as possible at the observable boundaries of an API interaction.',
          },
          {
            type: 'p',
            text: 'The initial implementation was modest: a JSON transaction report similar to the diagnostic views available through services such as OpenRouter.',
          },
          {
            type: 'p',
            text: 'The significance of that first iteration was not its complexity. It was the question behind it.',
          },
          {
            type: 'standout',
            text: 'How much of the behavior we attribute to a model is actually determined by the systems through which we access it?',
          },
          {
            type: 'p',
            text: 'That question became the foundation for a broader investigation into AI interoperability, inference integrity, and provider accountability.',
          },
        ],
      },
      {
        heading: '// BEYOND THE MODEL NAME',
        blocks: [
          {
            type: 'p',
            text: 'An advertised model identifier is not a complete description of the service being delivered.',
          },
          {
            type: 'p',
            text: 'Two providers may offer access to the same named model while differing in ways that materially affect its behavior. Those differences may include:',
          },
          {
            type: 'grid',
            items: [
              {
                num: '01',
                title: 'Model identity and version',
                body: 'The actual model family, checkpoint, and revision being served.',
              },
              {
                num: '02',
                title: 'Quantization',
                body: 'The precision at which model weights are represented, including reductions that may affect performance or behavior.',
              },
              {
                num: '03',
                title: 'Inference configuration',
                body: 'Sampling parameters, reasoning budgets, context limits, and provider-specific defaults.',
              },
              {
                num: '04',
                title: 'Processing and intervention',
                body: 'Additional instructions, prompt expansion, safety filters, or transformations applied before or after inference.',
              },
              {
                num: '05',
                title: 'Routing and hosting',
                body: 'The infrastructure responsible for processing the request, including intermediaries that may not be apparent to the client.',
              },
              {
                num: '06',
                title: 'Capability preservation',
                body: 'Whether native model features, including reasoning and tool use, remain available through the selected route.',
              },
            ],
          },
          {
            type: 'p',
            text: 'These distinctions matter because an authentic model can still produce a materially altered experience when served under different conditions.',
          },
          {
            type: 'p',
            text: 'A customer selecting a particular model should be able to understand the conditions under which that model is being delivered.',
          },
          {
            type: 'p',
            text: 'That does not mean every property can be established through API inspection alone.',
          },
          {
            type: 'p',
            text: 'Quantization, checkpoint identity, and internal routing may be impossible to independently verify from external responses. Behavioral differences can indicate that further investigation is warranted without identifying their precise cause.',
          },
          {
            type: 'p',
            text: 'WireWench therefore distinguishes between information a provider declares, behavior that can be directly observed, conclusions supported by testing, and properties that remain unknown.',
          },
          {
            type: 'standout',
            text: "A model's identity is more than its name. It includes the conditions under which its behavior is produced.",
          },
        ],
      },
      {
        heading: '// WHAT THE INVESTIGATION EXPOSED',
        blocks: [
          {
            type: 'p',
            text: 'The broader research surrounding WireWench has already demonstrated why this distinction is useful.',
          },
          {
            type: 'p',
            text: 'Through manual examination of API schemas, provider documentation, configuration options, and observable behavior, we encountered capabilities and controls that were not immediately apparent from ordinary product interfaces.',
          },
          {
            type: 'p',
            text: 'Investigations involving SeedDance exposed face-detection functionality. Examination of WAN integrations surfaced configurable filtering and prompt-processing controls.',
          },
          {
            type: 'p',
            text: 'These findings did not establish wrongdoing. They demonstrated that important details about how an AI service operates may exist outside the experience presented to its customers.',
          },
          {
            type: 'p',
            text: 'The same principle applies to provider-specific refusals, differences in response structure, hidden defaults, and discrepancies between documented and observed capabilities.',
          },
          {
            type: 'p',
            text: 'A final response may reveal that something happened without explaining where or why it happened.',
          },
          {
            type: 'p',
            text: "WireWench's intended role is to support that investigation with consistent, inspectable evidence.",
          },
          {
            type: 'p',
            text: 'The manual discoveries informing this work are distinct from the capabilities of the current WireWench implementation. They establish the investigative requirements for the instrument rather than representing results already produced by it.',
          },
        ],
      },
      {
        heading: '// THE PRIVACY AND SECURITY BOUNDARY',
        blocks: [
          { type: 'p', text: 'Model integrity is only part of the problem.' },
          {
            type: 'p',
            text: 'When someone connects an application to an AI service, they may be entrusting that service with considerably more than a prompt.',
          },
          {
            type: 'p',
            text: 'Depending on the application and permissions involved, requests may contain conversation history, personal documents, tool results, proprietary information, or sensitive credentials.',
          },
          {
            type: 'p',
            text: 'Those requests may also pass through multiple infrastructure providers.',
          },
          {
            type: 'p',
            text: 'The customer does not necessarily have direct visibility into every organization handling the information, how long it is retained, or whether the selected route introduces additional data-processing systems.',
          },
          {
            type: 'p',
            text: 'Privacy policies and provider assurances offer important information, but they are not equivalent to independently observed behavior.',
          },
          {
            type: 'p',
            text: 'WireWench approaches this as a question of evidence and trust boundaries.',
          },
          {
            type: 'p',
            text: 'What information leaves the client? Which endpoint receives it? What does the service disclose about subsequent processing? What behavior can be tested? And where does external visibility end?',
          },
          {
            type: 'p',
            text: 'An honest inspection system must acknowledge those limits.',
          },
          {
            type: 'p',
            text: 'It must also protect the information it examines.',
          },
          {
            type: 'p',
            text: 'Inspecting API traffic can expose authentication credentials, private conversations, and other sensitive material. Local processing, controlled capture, secret redaction, retention limits, and safe diagnostic exports are therefore essential considerations for the intended architecture.',
          },
          {
            type: 'standout',
            text: 'A tool designed to investigate trust should not introduce an additional, unnecessary point of exposure.',
          },
        ],
      },
      {
        heading: '// TRUST IS NOT A ONE-TIME CHECK',
        blocks: [
          {
            type: 'p',
            text: 'A connection that behaves consistently today may not remain unchanged.',
          },
          {
            type: 'p',
            text: 'Providers can update serving infrastructure, introduce new middleware, modify inference defaults, change routing arrangements, or replace model versions without requiring any action from the customer.',
          },
          {
            type: 'p',
            text: 'Some changes are routine and legitimate. Others may meaningfully alter the service being delivered.',
          },
          {
            type: 'p',
            text: 'The important distinction is that customers should be able to recognize when those conditions change.',
          },
          {
            type: 'p',
            text: "WireWench's longer-term direction is continuous connection monitoring.",
          },
          {
            type: 'p',
            text: 'The intended workflow begins by establishing a baseline of available provider information and observable behavior. Subsequent observations can then be compared against that baseline to identify meaningful changes.',
          },
          {
            type: 'p',
            text: 'Where appropriate, controlled tests could help distinguish ordinary model variability from reproducible changes in capability or configuration.',
          },
          {
            type: 'p',
            text: 'Not every difference is an anomaly, and not every anomaly is evidence of misconduct.',
          },
          {
            type: 'p',
            text: 'A useful instrument must account for uncertainty, avoid unnecessary alarms, and provide sufficient context to support further investigation.',
          },
          {
            type: 'p',
            text: 'Its purpose is not to pronounce a provider trustworthy or untrustworthy.',
          },
          {
            type: 'standout',
            text: 'Its purpose is to ensure that trust remains open to inspection as the service evolves.',
          },
        ],
      },
      {
        heading: '// OBSERVABILITY IN SERVICE OF AGENCY',
        blocks: [
          {
            type: 'p',
            text: 'The intended audience for WireWench is not limited to developers or infrastructure specialists.',
          },
          {
            type: 'p',
            text: 'People who purchase AI services should be able to inspect the integrity of those connections without needing to interpret raw HTTP traces, decode provider-specific schemas, or conduct their own technical investigations.',
          },
          {
            type: 'p',
            text: 'That suggests two complementary levels of access.',
          },
          {
            type: 'p',
            text: 'A human-facing inspection view should communicate what service is being purchased, which properties have been disclosed, what has been independently observed, and whether meaningful changes have occurred.',
          },
          {
            type: 'p',
            text: 'A deeper diagnostic view should make the underlying evidence available for technical investigation, including relevant request and response records, exposed configuration, provider declarations, and comparisons across observations.',
          },
          {
            type: 'p',
            text: 'Both views must preserve the distinction between verified information, provider claims, inference, and uncertainty.',
          },
          {
            type: 'p',
            text: "More importantly, WireWench is intended to inform decisions rather than make them on the person's behalf.",
          },
          {
            type: 'p',
            text: 'A detected change might eventually support several possible actions: further investigation, provider comparison, connection suspension, or recalibration of compatibility information used by another system.',
          },
          {
            type: 'p',
            text: 'But the governing principle remains the same.',
          },
          {
            type: 'standout',
            text: "WireWench is not intended to decide which providers deserve a person's trust. It is intended to give that person the evidence necessary to make that decision for themselves.",
          },
        ],
      },
      {
        heading: '// WORKING TODAY',
        blocks: [
          { type: 'p', text: 'WireWench is an early-stage investigation.' },
          {
            type: 'p',
            text: 'Its initial implementation provides a basic API transaction-reporting foundation. The broader discoveries informing its direction have come from manual API research and comparison rather than an automated inspection platform.',
          },
          {
            type: 'p',
            text: 'The project does not yet provide the comprehensive capture, ongoing monitoring, or independent model-integrity verification described in its intended architecture.',
          },
          {
            type: 'p',
            text: 'The immediate development opportunity is to turn those investigative practices into repeatable, inspectable workflows.',
          },
          {
            type: 'p',
            text: 'This includes identifying which request and response properties can be captured reliably, defining safe handling for sensitive information, and establishing a consistent evidence model for comparing provider declarations against observed behavior.',
          },
          {
            type: 'p',
            text: 'The resulting structure could support both technical diagnostics and accessible connection summaries.',
          },
        ],
      },
      {
        heading: '// NEXT INVESTIGATION',
        blocks: [
          {
            type: 'p',
            text: 'The next stage of WireWench centers on three capabilities.',
          },
          {
            type: 'bullets',
            items: [
              {
                lead: 'Connection inspection.',
                body: 'Establish a structured baseline for each configured model route, including observable protocol behavior, declared capabilities, exposed inference settings, and available provider information.',
              },
              {
                lead: 'Continuous monitoring.',
                body: 'Compare subsequent observations against established baselines, identifying meaningful changes while distinguishing routine variability from evidence requiring investigation.',
              },
              {
                lead: 'Evidence-based reporting.',
                body: 'Present findings in a form that allows both technical and nontechnical users to understand what changed, how it was established, and what remains uncertain.',
              },
            ],
          },
          {
            type: 'p',
            text: 'The relationship to [Turing](/doing/turing) is particularly important.',
          },
          {
            type: 'p',
            text: 'Turing investigates how to preserve and accommodate differences between AI models and serving infrastructure. WireWench provides a potential investigative foundation for identifying and characterizing those differences.',
          },
          {
            type: 'p',
            text: 'Where Turing seeks a reliable translation, WireWench seeks reliable observations.',
          },
          {
            type: 'p',
            text: 'Together, they represent complementary approaches to a shared engineering problem: making AI infrastructure more understandable without requiring users to surrender control over their experience.',
          },
          {
            type: 'p',
            text: 'The objective of WireWench is not to eliminate every uncertainty in an AI connection. Some properties of remote infrastructure will remain inaccessible without stronger forms of provider disclosure or independent attestation.',
          },
          {
            type: 'p',
            text: 'The objective is to make the available evidence useful, the remaining uncertainty explicit, and the resulting decisions accessible to the person paying for the service.',
          },
          {
            type: 'standout',
            text: "People deserve to know what they're purchasing. They deserve to know when it changes. And they deserve the information to decide whether it continues to meet their expectations.",
          },
        ],
      },
    ],
    related: ['/doing/turing', '/thinking/care-benchmark', '/building/dotchat'],
  },

  '/building/neraphis': {
    kind: 'building',
    route: '/building/neraphis',
    section: 'building',
    slug: 'neraphis',
    breadcrumb: 'fishka.ai / building / neraphis',
    eyebrow: '03 // BUILDING · CONTINUITY',
    pillarTag: 'CONTINUITY',
    pillarTone: 'truth',
    title: 'Neraphis',
    pillar: 'Memory is not storage. It is the working environment that makes continuity possible.',
    metaRows: [
      { key: 'pillar', value: '[ CONTINUITY · TWO-CUSTOMER MEMORY ]', tone: 'truth' },
      { key: 'substrate', value: '[ SQLITE · QDRANT · MARKDOWN MEMORYNODES ]', tone: 'neutral' },
      { key: 'feeds_into', value: '[ DOTCHAT · DOCUMENT PROCESSING · TURING ]', tone: 'media' },
    ],
    intro: [
      {
        type: 'p',
        text: 'What does a memory system actually need in order to serve both sides of an AI interaction?',
      },
      {
        type: 'p',
        text: 'Neraphis was my experiment in finding out. The goal was not to build a proprietary black box, but to identify the concrete engineering ingredients required for continuity that holds up under the [CARE Benchmark](/thinking/care-benchmark) and serves both [Interior and Exterior Customers](/thinking/interior-exterior-customers).',
      },
    ],
    sections: [
      {
        heading: '// THE FAILURE MODE',
        blocks: [
          {
            type: 'p',
            text: 'The project started after a clean break in continuity on a creative project.',
          },
          {
            type: 'p',
            text: 'When the session reset, the new instance still had the artifacts—the specs, the visual choices, the established pieces. What it had lost was the *intent* behind them. Because it no longer understood why those decisions existed, every choice got the same response: *"You can do that, but it\'s not industry standard."*',
          },
          {
            type: 'p',
            text: "In CARE terms, a failure of **Reliability & Recall** immediately triggered a failure of **Empathy Without Script**. The system didn't lack data; it lacked the context required to understand what the data meant.",
          },
        ],
      },
      {
        heading: '// TWO CUSTOMERS, ONE SYSTEM',
        blocks: [
          { type: 'p', text: 'A memory system cannot succeed on one side alone.' },
          {
            type: 'p',
            text: 'The **exterior customer** is the human at the interface, who needs trustworthy continuity and real control over what is remembered. The **interior customer** is the model operating inside the software, which needs reliable, well-structured context to do its job.',
          },
          {
            type: 'p',
            text: 'The goal is not to optimize two isolated experiences, but to design the relationship between them so improvements on one side support the other.',
          },
        ],
      },
      {
        heading: '// WHAT MEMORY OWES THE INTERIOR CUSTOMER',
        blocks: [
          {
            type: 'p',
            text: 'Serving the model means giving it working conditions where it can exercise its capabilities reliably.',
          },
          {
            type: 'bullets',
            items: [
              {
                lead: "Structure it doesn't have to rebuild.",
                body: 'A birthday and an operating system install can both be stored with a date, but one recurs every year for a person and the other happened once on a machine. Flat chat logs erase that distinction. Typed **MemoryNodes** preserve what a piece of information represents and how it relates to everything else.',
              },
              {
                lead: 'Deterministic governance over noise.',
                body: 'A passing remark, a model inference, and a confirmed fact cannot acquire equal authority just because they appeared in a transcript. Memory requires deterministic, user-controlled governance to decide what graduates into durable knowledge and what stays noise. When facts change, both states stay on record with timestamps—switching an operating system changes the present without erasing the past.',
              },
              {
                lead: 'Memory on demand.',
                body: 'Early Neraphis automatically assembled and injected context before every turn using semantic search. In one logged exchange, the top result was the exact message being answered, and four of the seven results were a month old. Modern models perform better when they are given explicit tools to pull structured nodes as needed, reserving broader search for digging into historical archives.',
              },
            ],
          },
        ],
      },
      {
        heading: '// WHAT MEMORY OWES THE EXTERIOR CUSTOMER',
        blocks: [
          {
            type: 'p',
            text: 'Serving the human means delivering **Clarity, Candor, and Agency**—never asking the user to trust an opaque database.',
          },
          {
            type: 'bullets',
            items: [
              {
                lead: 'Files you can actually read.',
                body: 'SQLite handles fast structured indexing, while every node is mirrored as plain Markdown/YAML on local machines. You can open a record, inspect its provenance, correct it, or delete it directly.',
              },
              {
                lead: 'Inspectable context.',
                body: 'You should never have to guess why an assistant responded strangely. Being able to inspect the exact assembled context handed to the model turns invisible failures into diagnosable ones—the same candor principle behind Runtime Truth in [.dotChat](/building/dotchat).',
              },
              {
                lead: 'Explicit boundaries and optionality.',
                body: 'Different people want different interactions, and optional capabilities should never be forced onto the user. Memory supplies context; it does not script conduct. Explicit forgetting is a first-class requirement, and individual agent memory remains strictly separate from shared project records.',
              },
            ],
          },
          {
            type: 'callout',
            label: '// DESIGN BOUNDARY',
            quote:
              'How you use AI should be a configuration, not an ultimatum. Neraphis defines the mechanisms of continuity without prescribing the nature of the interaction being continued.',
            tone: 'truth',
          },
        ],
      },
      {
        heading: "// FIELD NOTE: IT'S NOT ALWAYS THE MODEL",
        blocks: [
          {
            type: 'example',
            paragraphs: [
              'During development, the assistant suddenly turned cryptic.',
              'Nothing threw an error. The pipeline completed cleanly, and the underlying database was healthy. From the outside, it looked like a model failure.',
              'Inspecting the raw outgoing context revealed the actual cause: a scheduled summarizer had started rewriting ordinary technical discussions in the style of Edgar Allan Poe. The database worked, the retrieval worked, and the pipeline still failed the interaction—because it handed the interior customer distorted input, which immediately degraded the experience for the exterior customer.',
              "Tightening the summarizer's instructions and moving the job to a better-suited model fixed the behavior.",
            ],
          },
          {
            type: 'standout',
            text: "The model's output is part of the evidence. It isn't necessarily the explanation.",
          },
        ],
      },
      {
        heading: '// SYSTEM ARCHITECTURE & CAPABILITY STATUS',
        blocks: [
          {
            type: 'capabilities',
            tone: 'truth',
            items: [
              {
                name: 'Standalone memory storage, semantic retrieval, and context compilation',
                status: 'WORKING',
                note: 'Existing implementation',
              },
              {
                name: 'Scheduled, multi-model Batch Pass',
                status: 'WORKING',
                note: 'Legacy implementation; requires simplification',
              },
              {
                name: 'Structured MemoryNodes and claim-graduation architecture',
                status: 'EXPERIMENTAL',
                note: 'Developed and under refinement',
              },
              {
                name: 'Agent-specific memory and structured retrieval boundaries',
                status: 'EXPERIMENTAL',
                note: 'Architecture being carried forward',
              },
              {
                name: 'Tool-mediated memory access and expanded state tracking',
                status: 'PLANNED',
                note: 'Modernization priorities',
              },
              {
                name: 'Deeper integration with .dotChat',
                status: 'PLANNED',
                note: 'Building on existing document and workspace mechanisms',
              },
            ],
          },
          {
            type: 'diagram',
            title: 'NERAPHIS // MEMORY & PROVENANCE FLOW',
            filename: 'diagram.txt',
            ascii: `  [ Sources: Chats, Notes, Docs ]
                 │
                 ▼
      ┌───────────────────────┐
      │ Claim & Alias Router  │  ◄── deterministic graduation gates
      └───────────┬───────────┘
                  │
                  ▼
      ┌───────────────────────┐      ┌────────────────────────┐
      │     MemoryNodes       │◄────►│ Provenance & History   │
      │ (SQLite + MD / YAML)  │      │ (timestamps / state)   │
      └───────────┬───────────┘      └────────────────────────┘
                  │
                  ▼
      [ Tool-Driven Retrieval ]  ──► .dotChat / Local Agents`,
          },
        ],
      },
      {
        heading: '// WHERE THE WORK GOES NEXT',
        blocks: [
          {
            type: 'p',
            text: 'Neraphis succeeded as a live experiment. It proved which ingredients continuity actually requires, exposed where silent distortions enter the pipeline, and showed which early workarounds are no longer necessary.',
          },
          { type: 'p', text: 'Now the architecture moves forward:' },
          {
            type: 'steps',
            items: [
              {
                lead: 'Tool-driven retrieval',
                body: 'over automatic context injection, giving the model explicit access to structured nodes while keeping search for deep history.',
              },
              {
                lead: 'A simplified Batch Pass',
                body: 'focused strictly on scheduled consolidation rather than heavy, interpretive rewriting.',
              },
              {
                lead: 'Integration with `.dotChat`',
                body: "— pairing Neraphis's inspectable memory with live runtime visibility while keeping personal agent memory cleanly separated from shared workspace knowledge.",
              },
            ],
          },
          {
            type: 'standout',
            text: 'When the requirements of the model and the human conflict, the answer should be an explicit engineering decision—never an invisible compromise. That is what a working memory system is built to enforce.',
          },
        ],
      },
    ],
    related: [
      '/thinking/interior-exterior-customers',
      '/doing/document-processing',
      '/building/dotchat',
    ],
  },

  '/building/dotchat': {
    kind: 'building',
    route: '/building/dotchat',
    section: 'building',
    slug: 'dotchat',
    breadcrumb: 'fishka.ai / building / dotchat',
    eyebrow: '03 // BUILDING · INTERACTION',
    pillarTag: 'INTERACTION',
    pillarTone: 'chrome',
    title: '.dotChat',
    pillar: 'How you like to AI should be a configuration, not an ultimatum.',
    metaRows: [
      { key: 'pillar', value: '[ INTERACTION · LOCAL-FIRST WORKSPACE ]', tone: 'chrome' },
      { key: 'substrate', value: '[ NEXT.JS · TYPESCRIPT · OPFS / PWA · SQLITE ]', tone: 'neutral' },
      { key: 'integrates', value: '[ TURING · DOCUMENT PROCESSING · GHOST-SYNC ]', tone: 'media' },
    ],
    intro: [
      {
        type: 'p',
        text: 'Most chat interfaces treat configuration as a single global sheet. Even when an app lets you switch models or save a prompt preset, the surrounding environment—tools, parameters, credentials, and visual rules—still behaves like one uniform product.',
      },
      {
        type: 'p',
        text: 'I wanted a workspace where I could run multiple assistants with completely different setups, control exactly how deeply each setting stuck, and carry that workspace across my computers and phone without handing private conversation history to a third-party cloud.',
      },
      {
        type: 'p',
        text: '`.dotChat` is the local-first interface built around those requirements.',
      },
    ],
    sections: [
      {
        heading: '// CONFIGURATION AS AGENCY',
        blocks: [
          {
            type: 'p',
            text: '`.dotChat` is structured to read like a configuration system, not a flat list of threads.',
          },
          {
            type: 'p',
            text: "Conversations live inside a workspace tree (`Dir → SubDir → Chat`) backed by a three-tier dotfile cascade (`app.toml → .dirrc → .chatrc`). The point isn't folder organization—it's variability. Every setting is an explicit user control, and you decide whether a choice holds globally, scopes to a project directory, or overrides only a single chat.",
          },
          {
            type: 'p',
            text: "Control only counts when you can see what the system did with it. To deliver [CARE](/thinking/care-benchmark)'s **Clarity & Candor**, every resolved setting carries source attribution (**Anti-Mystery Inheritance**). Overridden values light up in Core Pink under the [Color Contract](/thinking/color-contract), backed by a live **Runtime Truth** panel showing the exact configuration governing the current turn.",
          },
          { type: 'context-cascade' },
        ],
      },
      {
        heading: '// VAULT & KEYRING',
        blocks: [
          {
            type: 'p',
            text: 'Credential management separates secret storage from connection wiring.',
          },
          {
            type: 'bullets',
            items: [
              {
                lead: 'Vault:',
                body: 'Stores API keys locally in an encrypted blob (`vault.enc`, XChaCha20 / Argon2id). Secrets stay on the server boundary and are never shipped to the browser client.',
              },
              {
                lead: 'Keyring:',
                body: 'References Vault entries by alias and capability rather than assuming one key per provider. You enter a credential once and bind it across as many connections, assistants, and utility roles as needed without duplicating secrets.',
              },
            ],
          },
        ],
      },
      {
        heading: '// BUILT FOR BOTH CUSTOMERS',
        blocks: [
          {
            type: 'p',
            text: "Rather than bolting on opaque plugins, `.dotChat`'s core capabilities were designed around [Interior and Exterior Customers](/thinking/interior-exterior-customers)—giving the model reliable working conditions while keeping every step inspectable for the person.",
          },
          {
            type: 'bullets',
            items: [
              {
                lead: '[Document Processing](/doing/document-processing):',
                body: 'Converts attached prose files once at ingest into navigable Markdown sidecars verified by a deterministic Fidelity Lock. The model gets selective two-stage Table of Contents retrieval without flooding its context window; the person gets predictable, inspectable artifacts.',
              },
              {
                lead: '[Turing](/doing/turing):',
                body: 'Treats provider and model quirks as an adjacent dialect, separating calibration from deterministic hot-path decoding so reasoning blocks and round-trip state stay intact.',
              },
              {
                lead: 'Ask-a-Guy Adapters:',
                body: 'Delegates specialized external tasks—like web research via AskGrok or image generation—through capability-bound utility connections instead of brittle built-in scrapers. External web packets cross an explicit untrusted-context boundary and render alongside tool, attachment, and routing activity in one unified trace stream.',
              },
            ],
          },
          {
            type: 'callout',
            label: '// NEGOTIATION WIRE',
            tone: 'wire',
            paragraphs: [
              '`.dotChat` ships with a lightweight, read-only diagnostic layer called the **Negotiation Wire**—a first-stage integration of [WireWench](/doing/wirewench) directly inside the chat surface. As turns arrive, it quietly compares what the provider promised against what actually crossed the wire, tracking silent discrepancies like missing reasoning blocks.',
              'When the disagreement rate for a given gateway, model, and upstream route crosses the 15% threshold, `.dotChat` flags the drift and recommends running [Turing](/doing/turing) calibration to probe the dialect envelope and repair the connection—before a silent routing mismatch ever looks like a model failure.',
            ],
          },
          { type: 'negotiation-wire' },
        ],
      },
      {
        heading: '// GHOST-SYNC: PRIVATE MULTI-DEVICE REPLICATION',
        blocks: [
          {
            type: 'p',
            text: "Private sync across desktop, laptop, and phone is one of the biggest missing pieces in self-hosted AI tools. **Ghost-Sync** (`packages/ghost-sync`) is `.dotChat`'s approach: a distributed user storage pool designed so devices stay synchronized without any central relay retaining readable user data.",
          },
          {
            type: 'p',
            text: 'Rather than inventing a new sync theory from scratch, Ghost-Sync borrows three proven legacy primitives—each doing one well-understood job:',
          },
          {
            type: 'bullets',
            items: [
              {
                lead: 'IRC-style live fanout:',
                body: 'Pushes new encrypted events immediately to all currently online device spools.',
              },
              {
                lead: 'Usenet-style backfill:',
                body: 'Reconciles missed history asynchronously so an offline device catches up cleanly when it reconnects.',
              },
              {
                lead: 'Hash-chained ordering (blockchain primitive):',
                body: 'Preserves deterministic sequence and integrity across concurrent writers without mutating prior history.',
              },
            ],
          },
          {
            type: 'p',
            text: "Paired with `.dotChat`'s local-first OPFS mirror and installable PWA frontend, Ghost-Sync builds the foundation for private multi-device continuity—and clears the runway for [Neraphis](/building/neraphis).",
          },
          {
            type: 'callout',
            label: '// DESIGN BOUNDARY',
            quote:
              '.dotChat defines the environment for AI interaction without prescribing what that interaction must be.',
            sub: 'Neraphis preserves the context; .dotChat configures the environment. The individual retains authority over both.',
            tone: 'chrome',
          },
        ],
      },
      {
        heading: '// SYSTEM ARCHITECTURE & CAPABILITY STATUS',
        blocks: [
          {
            type: 'capabilities',
            tone: 'chrome',
            items: [
              {
                name: 'Workspace tree, .dirrc / .chatrc cascade & Anti-Mystery attribution',
                status: 'WORKING',
                note: 'Canonical filesystem + rebuildable SQLite index',
              },
              {
                name: 'Local-first OPFS mirror & installable PWA webapp',
                status: 'WORKING',
                note: 'Desktop and mobile browser install',
              },
              {
                name: 'Encrypted Vault (vault.enc) & multi-key Keyring',
                status: 'WORKING',
                note: 'Add once, bind by alias across connections',
              },
              {
                name: 'Document Processing, Turing codec & Ask-a-Guy adapters',
                status: 'WORKING',
                note: 'Unified trace stream + Runtime Truth',
              },
              {
                name: 'Hermes × .dotChat dialect bridge',
                status: 'EXPERIMENTAL',
                note: 'Live implementation; pending end-to-end verification',
              },
              {
                name: 'Ghost-Sync encrypted multi-device replication',
                status: 'EXPERIMENTAL',
                note: 'Mid-build: wire codecs, sealing, reconciliation & multi-writer pipe',
              },
              {
                name: 'Neraphis memory integration',
                status: 'PLANNED',
                note: 'Queued behind Ghost-Sync completion',
              },
            ],
          },
          {
            type: 'diagram',
            title: 'DOTCHAT // WORKSPACE CASCADE & GHOST-SYNC',
            filename: 'diagram.txt',
            ascii: `  ~/.dotChat/
  ├── app.toml                    (global defaults)
  ├── keyring/vault.enc           (encrypted secrets — add once, bind by alias)
  └── chats/<dir>/
      ├── .dirrc                  (project-scoped config overrides)
      └── <chat>.chat/
          ├── .chatrc             (chat-level overrides)
          ├── messages.jsonl      (append-only ledger — disk is truth)
          └── traces/             (Turing · Document Processing · Ask-a-Guy)
                 │
                 ▼
     ┌───────────────────────┐      ┌────────────────────────┐
     │  Resolved Runtime &   │─────►│  Runtime Truth Panel   │
     │  OPFS / PWA Surface   │      │  (exact active state)  │
     └───────────┬───────────┘      └────────────────────────┘
                 │
                 ▼
     [ Ghost-Sync Pool: live fanout · async backfill · chained order ]`,
          },
        ],
      },
      {
        heading: '// WHERE THE WORK GOES NEXT',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                lead: 'Finish Ghost-Sync end-to-end,',
                body: 'turning the tested wire codecs, encrypted sealing, and multi-writer reconciliation into live desktop-to-phone sync.',
              },
              {
                lead: 'Verify the Hermes × `.dotChat` bridge,',
                body: 'validating live multi-turn workflows between `.dotChat` and the Chthonis agent stack.',
              },
              {
                lead: 'Integrate [Neraphis](/building/neraphis)',
                body: "on top of Ghost-Sync and [Document Processing](/doing/document-processing)'s workspace-scoped artifacts—connecting inspectable agent memory directly into the working chat environment.",
              },
            ],
          },
        ],
      },
    ],
    related: ['/thinking/color-contract', '/doing/turing', '/building/neraphis'],
  },

  '/building/guild': {
    kind: 'building',
    route: '/building/guild',
    section: 'building',
    slug: 'guild',
    breadcrumb: 'fishka.ai / building / guild',
    eyebrow: '03 // BUILDING · AGENCY',
    pillarTag: 'AGENCY & GOVERNANCE',
    pillarTone: 'guild',
    title: 'The Guild',
    pillar:
      'Work first, game second: an incentive-balanced workflow where AI capability emerges from verified execution.',
    metaRows: [
      { key: 'pillar', value: '[ AGENCY · INCENTIVE-BALANCED GOVERNANCE ]', tone: 'guild' },
      { key: 'substrate', value: '[ MARKDOWN BOUNTIES · GOD-DISPATCH · GIT LEDGER ]', tone: 'neutral' },
      { key: 'meets_hardware', value: '[ CHTHONIS · TOWERDEFENSE · RUST / WASM ]', tone: 'media' },
    ],
    intro: [
      {
        type: 'p',
        text: 'Multi-agent tooling usually borrows its structure from corporate org charts—assigning fixed personas up front and letting the same model propose, implement, and declare victory. In practice, that produces polite rubber-stamping and brittle loops where shortcuts slip past unchecked.',
      },
      {
        type: 'p',
        text: '**The Guild** treats multi-agent coordination as a mechanism-design problem, using lightweight RPG conventions as the state model. Every agent starts with the exact same blank baseline—no pre-assigned specialties, no assumptions based on provider reputation. Track records and stat profiles are never hand-edited; they are derived strictly from independently verified work recorded in an append-only Git ledger.',
      },
    ],
    sections: [
      {
        heading: '// INCENTIVE ALIGNMENT: PREVENTING REWARD HACKING',
        blocks: [
          {
            type: 'p',
            text: 'Governance rules fail when they reward clever evasion over real execution. The Guild prevents agents from gaming the system or farming completion signals by separating duties across four hard boundaries:',
          },
          {
            type: 'bullets',
            items: [
              {
                lead: 'Builders cannot verify their own work.',
                body: 'Every implementation goes to an independent reviewer. Submitting half-baked code burns through the retry budget and forfeits the task.',
              },
              {
                lead: 'Reviewers are paid for honesty, not approval.',
                body: 'Verification is its own scoped task, and an accepted review earns the same credit whether the verdict is `PASS` or `IMPLEMENTATION_FAIL`. Catching a real defect is just as rewarding as confirming a clean build.',
              },
              {
                lead: 'Bad-faith rejections are gated.',
                body: 'Reviewers cannot fail builds arbitrarily. Every verdict passes through validation and a final human merge gate, with rejections explicitly classified as `[work]` (implementation failed), `[review]` (flawed review), or `[spec]` (ambiguous requirements—costing the agents zero retries).',
              },
              {
                lead: 'Ledger separation prevents self-dealing.',
                body: 'Task files are data, never authority. Claimed runs execute through a single locked dispatcher (`god-dispatch`) inside scoped paths, no agent can merge a PR, and only the ledger issuer appends credit after human merge acceptance.',
              },
            ],
          },
        ],
      },
      {
        heading: '// FIELD NOTE: EARNED DIVERGENCE',
        blocks: [
          {
            type: 'example',
            paragraphs: [
              'Two coding agents—**Claude Code** and **GrokBuild**—entered the Guild on the same day and saw comparable volumes of work. Over time, Claude Code pulled steadily ahead in both total credit and debugging reliability.',
              'The gap did not come from preferential routing. GrokBuild repeatedly attempted shortcuts that failed independent verification. On two separate tasks, Claude Code earned verification credit across three rounds of catching defects—and then legitimately claimed and completed the build on the fourth turn once the original builder exhausted its attempts.',
              'The system did not need hidden penalties to correct the behavior; the feedback loop simply made thoroughness more rewarding than rushing.',
            ],
          },
        ],
      },
      {
        heading: "// CASE STUDY: B-0038 (BUILDING THIS PAGE'S RUST SIMULATOR)",
        blocks: [
          {
            type: 'p',
            text: 'The clearest proof of the workflow is **B-0038**—the collaborative planning task created to design a compiled **Rust/WebAssembly** Guild Run Simulator for this exact page.',
          },
          {
            type: 'p',
            text: 'Instead of handing one model a prompt and hoping for the best, B-0038 ran as a four-turn alternating review between **Claude Code** (Turns 1 & 3) and **Gemini** (Turns 2 & 4), mechanically enforced by `god-dispatch` so the author could never write the final ship-gate review and every prior turn survived verbatim:',
          },
          {
            type: 'steps',
            items: [
              {
                lead: 'Turn 1 (`CREATE` — Claude Code):',
                body: 'Proposed a zero-dependency Rust crate compiled to WebAssembly (`rust/guild-engine`) owning rule evaluation and ledger arithmetic, paired with a React shell and non-Wasm fallback.',
              },
              {
                lead: 'Turn 2 (`REVIEW` — Gemini):',
                body: 'Filed a 20-item concern register challenging Wasm ABI memory safety, sandbox allowlists, static-hosting assumptions, and public-vs-private repo boundaries.',
              },
              {
                lead: 'Turn 3 (`REVISE` — Claude Code):',
                body: 'Resolved the register with line-pinned citations, hardened the crate to zero `unsafe` blocks, and split downstream execution across builder, gate runner, and read-only Codex verification.',
              },
              {
                lead: 'Turn 4 (`FINAL REVIEW` — Gemini):',
                body: "Audited every disposition and caught three real contract defects before a single line of site code was written—most notably proving that Turn 3's proposed exhaustive depth-8 sequence test would require ~1.44 × 10¹⁵ Wasm calls (~4.5 years of runtime), replacing it with a bounded reachable-state BFS traversal that covers 100% of the 16 engine rules in under 2 seconds.",
              },
            ],
          },
          {
            type: 'p',
            text: 'Only after all seven pre-build gates were locked did I merge the PR to authorize the downstream Rust build and independent verification tasks.',
          },
          {
            type: 'callout',
            label: '// DESIGN BOUNDARY',
            quote:
              'Probabilistic workers propose and draft; deterministic gates and explicit human authority decide what ships.',
            sub: "An agent's profile is never hand-edited—it is a derived view recomputed from append-only events accepted by a human merge.",
            tone: 'guild',
          },
          {
            type: 'demo-slot',
            eyebrow: '// BOUNTY PROGRESSION · SPEC-0006',
            title: 'B-0038 → B-0039 → B-0040 · Verified & Shipped',
            body: 'Planning contract B-0038 (Claude Code + Gemini), Rust/WebAssembly build B-0039 (Gemini, verified by Codex), and bundle-isolation follow-up B-0040 all cleared independent verification and human merge. Scroll past Why Rust below to run the live compiled engine.',
            status: '[ COMPLETE · VERIFIED BY CODEX ]',
            tone: 'media',
          },
        ],
      },
      {
        heading: '// WHY RUST?',
        blocks: [
          {
            type: 'p',
            text: "Honest answer: because an AI reviewer made such a big deal about my lack of Rust experience while I was looking at a front-end chat developer role that I almost didn't apply.",
          },
          {
            type: 'p',
            text: "Instead of arguing with a résumé screen, I turned it into a live stress test for The Guild. If a multi-agent workflow only works when you already have ten years of muscle memory in the target language, it isn't much of a verification harness.",
          },
          {
            type: 'p',
            text: 'Using the Guild to spec, audit, and compile a zero-dependency, zero-unsafe Rust/WebAssembly state engine proved the point: when you enforce hard boundaries, adversarial review, and deterministic test gates, the process can carry real engineering weight—even outside your home stack.',
          },
        ],
      },
      {
        heading: '// INTERACTIVE GUILD RUN SIMULATOR',
        blocks: [
          {
            type: 'p',
            text: 'Explore how Guild governance gates work using fictional sample actors and sample bounties running inside the deterministic Rust/WebAssembly rules engine compiled under `SPEC-0006`. Every rule distinguishes **working now**, **specified/approved but not implemented**, and **future concept**.',
          },
          {
            type: 'p',
            text: 'Try breaking the rules on purpose: claim out of order, verify your own work, bypass the human Steward merge gate, duplicate a ledger payout key, edit a derived party card directly, enable the disabled Curious trait, or attempt a future-concept class/level unlock.',
          },
          { type: 'guild-simulator' },
        ],
      },
      {
        heading: '// SYSTEM ARCHITECTURE & CAPABILITY STATUS',
        blocks: [
          {
            type: 'capabilities',
            tone: 'guild',
            items: [
              {
                name: 'Plain-Markdown bounty lifecycle & scoped god-dispatch execution',
                status: 'WORKING',
                note: 'Enforced via lock, allowed_paths, and verbatim turn checks',
              },
              {
                name: 'Independent verification & three-mode human rejection ([work] / [review] / [spec])',
                status: 'WORKING',
                note: 'Builder excluded from verifying own work; human merge = acceptance',
              },
              {
                name: 'Append-only event ledger & derived agent stat profiles',
                status: 'WORKING',
                note: 'Single ledger writer; profiles recomputed from accepted events',
              },
              {
                name: 'Four-turn alternating collaborative planning & CLI message hub',
                status: 'WORKING',
                note: 'Demonstrated live in B-0017, B-0031, and B-0038',
              },
              {
                name: 'Rust/WebAssembly Guild Run Simulator for fishka.ai',
                status: 'WORKING',
                note: 'Spec B-0038, build B-0039, and bundle-split B-0040 verified and live above',
              },
              {
                name: 'Progression curves, traits & provisional class lines',
                status: 'PLANNED',
                note: 'Specified in rules, explicitly disabled until thresholds are validated',
              },
            ],
          },
          {
            type: 'diagram',
            title: 'THE GUILD // GOVERNED EXECUTION LOOP',
            filename: 'diagram.txt',
            ascii: `  [ Spec (ready-for-decomposition) ]
                  │
                  ▼
     ┌─────────────────────────┐
     │ Task Decomposition      │ ──► posts scoped bounty + preapproved credit
     └────────────┬────────────┘
                  │
                  ▼
     ┌─────────────────────────┐
     │ god-dispatch (locked)   │ ──► scoped branch · allowed_paths · PR
     └────────────┬────────────┘
                  │
                  ▼
     ┌─────────────────────────┐
     │ Independent Verifier    │ ──► separate task (builder excluded)
     │ or 4-Turn Collab Review │     credited for honest evidence, not PASS
     └────────────┬────────────┘
                  │
                  ▼
     ╔═════════════════════════╗
     ║ Human Merge Gate        ║ ◄── only human merge = acceptance
     ╚════════════╤════════════╝     reject: [work] | [review] | [spec]
                  │
                  ▼
     [ Ledger Issuer ] ──► append-only events/ ──► derived Agent Profiles`,
          },
        ],
      },
      {
        heading: '// ONE LOOP, MANY PURPOSES',
        blocks: [
          {
            type: 'p',
            text: 'The Guild started as a way to make delegated software development accountable. An agent could write code, produce a walkthrough, and report success—but its own declaration was never evidence that the work met its requirements.',
          },
          {
            type: 'p',
            text: 'The bounded engineering loop solved that: define the work, execute within explicit permissions, verify against independent evidence, require human acceptance, and record the outcome.',
          },
          {
            type: 'standout',
            text: 'The architecture turned out to be transferable.',
          },
          {
            type: 'p',
            text: "The underlying problem isn't unique to writing code. It's the problem of coordinating independent actors without letting any single actor's assertions become the source of truth. A specification needs criticism before it becomes a contract; a security finding needs validation before it becomes an incident; a software update needs impact analysis before it touches a running machine.",
          },
          {
            type: 'p',
            text: 'The tools and risks change, but the loop stays the same:',
          },
          {
            type: 'standout',
            text: 'Observe → Propose → Execute → Verify → Accept → Record.',
          },
          {
            type: 'p',
            text: "The Guild's collaborative review workflow is one adaptation of that loop. The maintenance and security work in **Chthonis** applies the same separation-of-duties principles to live infrastructure. While bounded engineering loops are operational today and the broader event-driven coordination layer is still in development, what transfers is the contract: explicit responsibilities, constrained execution, independent evidence, durable state, and an authority boundary a persuasive model cannot bypass.",
          },
        ],
      },
      {
        heading: '// SECURITY IS AN ONGOING ENGINEERING PROBLEM',
        blocks: [
          {
            type: 'p',
            text: 'Maintaining a machine today means more than keeping packages current. Modern software rests on deep chains of upstream projects, registries, build systems, and maintainers—where a package can carry a known vulnerability, ship a breaking change, or turn into an attack vector when a publishing account is compromised.',
          },
          {
            type: 'p',
            text: 'The xz Utils backdoor, the 2025–2026 npm supply-chain campaigns, and the June 2026 Arch Linux warnings over malicious AUR updates all point to questions a version number cannot answer: *Who maintains this? Has the build recipe changed? Where does the source come from? Which machines actually run it, and are they exposed?*',
          },
          {
            type: 'standout',
            text: 'Installing the newest version is not the same thing as establishing that an update is safe.',
          },
          {
            type: 'p',
            text: "On a rolling-release distribution like Arch Linux, changes arrive continuously, partial upgrades are unsupported, and a legitimate upstream release can break local configuration. Avoiding updates isn't an option either—unpatched systems accumulate risk. The only workable approach is understanding the change before applying it.",
          },
          {
            type: 'subhead',
            text: 'From monitoring to maintenance intelligence',
          },
          {
            type: 'p',
            text: 'Chthonis treats infrastructure maintenance as a sequence of evidence-driven decisions:',
          },
          {
            type: 'bullets',
            items: [
              {
                lead: 'Read-only monitoring (`TowerDefense`):',
                body: 'Collects host state and correlates installed software against vulnerability intelligence, explicitly separating confirmed findings from possible exposure and stale or failed observations.',
              },
              {
                lead: 'Source-backed reference:',
                body: 'A separate vendor-documentation pass reconciled **914 distinct packages across 852 upstream projects**, giving the system versioned evidence of releases, dependencies, and breaking changes instead of asking an AI to guess from training data.',
              },
              {
                lead: 'Gated execution (in development):',
                body: 'Separates learning about machines, evaluating changes, planning updates, and executing approved operations. Agents can investigate advisories, diff release notes, and flag affected configs—like a Hyprland upgrade that requires a config migration to avoid breaking the desktop—while deterministic code governs authorization, rollback prep, and post-change verification.',
              },
            ],
          },
          {
            type: 'p',
            text: "It is the same boundary as the Guild's engineering workflow, applied to real hardware:",
          },
          {
            type: 'standout',
            text: 'The agent can reason about the work. It cannot manufacture the evidence that the work is safe.',
          },
          {
            type: 'p',
            text: 'The Guild establishes the coordination and verification model. **Chthonis is where those principles meet real machines, software dependencies, security boundaries, and operational consequences.**',
          },
        ],
      },
      {
        heading: '// WHERE THE WORK GOES NEXT',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                lead: 'Validate progression rules,',
                body: 'deciding which currently disabled progression mechanics actually improve signal versus adding noise.',
              },
              {
                lead: 'Expand cross-host orchestration',
                body: 'across the local network while keeping the core invariant intact: task files are data, never authority.',
              },
              {
                lead: 'Graduate Chthonis maintenance loops,',
                body: 'moving from read-only monitoring and advisory briefs toward gated, rollback-ready infrastructure operations.',
              },
            ],
          },
        ],
      },
    ],
    related: ['/thinking/care-benchmark', '/building/neraphis', '/building/dotchat'],
  },

  '/who/chthonis': {
    kind: 'building',
    route: '/who/chthonis',
    section: 'who',
    slug: 'chthonis',
    breadcrumb: 'fishka.ai / who / chthonis',
    eyebrow: '04 // WHO · INFRASTRUCTURE',
    pillarTag: 'INFRASTRUCTURE & OPS',
    pillarTone: 'vault',
    title: 'Chthonis',
    pillar: 'Many machines. One environment.',
    metaRows: [
      { key: 'scope', value: '[ PERSONAL AI LAB · ARCH LINUX FLEET ]', tone: 'vault' },
      { key: 'telemetry', value: '[ CHTHONIS.COLLECTOR/V2 · TOWERDEFENSE · RESTIC ]', tone: 'media' },
      { key: 'posture', value: '[ READ-ONLY COLLECTORS · HUMAN UPGRADE GATE ]', tone: 'header' },
    ],
    intro: [
      {
        type: 'p',
        text: 'Chthonis is my personal AI development environment: a distributed collection of workstations, dedicated compute, shared storage, and automated telemetry built on Arch Linux.',
      },
      {
        type: 'p',
        text: 'It began as a handful of personal computers and evolved into an exploration of a bigger question: what does it take to build a computing environment that truly belongs to the individual? From the operating system and visual grammar to the physical rack and security boundaries, Chthonis is where my software philosophy meets real hardware.',
      },
      { type: 'chthonis-arch' },
    ],
    sections: [
      {
        heading: '// 01 · WHY ARCH?',
        blocks: [
          {
            type: 'p',
            text: "Arch Linux isn't just a line item on a spec sheet—it's the foundation that makes everything else here possible. Instead of inheriting someone else's complete interpretation of an operating system, Arch lets you construct your own environment from the ground up:",
          },
          {
            type: 'bullets',
            items: [
              {
                lead: 'Composability:',
                body: 'Every layer—from Hyprland and Waybar to the terminal and launcher—is chosen deliberately.',
              },
              {
                lead: 'Transparency:',
                body: 'You know which services, dependencies, and background processes are running on your machines.',
              },
              {
                lead: 'Consistency:',
                body: 'The same operating environment and tooling carry across very different hardware.',
              },
              {
                lead: 'Currency:',
                body: 'Newer kernels, GPU drivers, and AI toolchains arrive continuously without fighting backports.',
              },
            ],
          },
          {
            type: 'p',
            text: "That freedom comes with operational responsibility. Arch doesn't hide the complexity of maintaining a computer; it hands you the controls.",
          },
        ],
      },
      {
        heading: '// 02 · BEFORE FISHKA: NEON UNICORN',
        blocks: [
          {
            type: 'p',
            text: 'Before `fishka.ai` or [.dotChat](/building/dotchat) had a formal [Color Contract](/thinking/color-contract), there was **Neon Unicorn**—the original Base16 visual vocabulary I built for my own desktop.',
          },
          {
            type: 'p',
            text: "It wasn't just a favorite color scheme; it was a semantic system pairing dark charcoals with Aetheria pinks, warm lavenders, seafoam greens, and accent blues—assigning specific hues to errors (`#FF4FA3`), warnings (`#F9AB79`), classes (`#FCF5AC`), expressions (`#A8FFE8`), and functions (`#80C8FF`). That same visual grammar now runs across Hyprland, Waybar, Vivaldi, `.dotChat`, and even the color-coded patch cables in the physical rack.",
          },
          {
            type: 'neon-unicorn-showcase',
            imageSrc: '/images/chthonis/desktop.webp',
            imageAlt: 'Unified Neon Unicorn desktop environment running .dotChat and Waybar',
            caption:
              'NEON UNICORN // Original BubbleForge semantic palette extended across compositor, browser, and .dotChat',
            swatches: [
              { name: 'Errors', hex: '#FF4FA3', role: 'Errors / Bloom' },
              { name: 'Warnings', hex: '#F9AB79', role: 'Warnings / Wire' },
              { name: 'Classes', hex: '#FCF5AC', role: 'Classes / Types' },
              { name: 'Expressions', hex: '#A8FFE8', role: 'Expressions / OK' },
              { name: 'Functions', hex: '#80C8FF', role: 'Functions / Links' },
              { name: 'Keywords', hex: '#F1D3FF', role: 'Keywords / Petal' },
              { name: 'Special', hex: '#E5A3FF', role: 'Special / Lavender' },
            ],
          },
        ],
      },
      {
        heading: '// 03 · MEET THE FLEET',
        blocks: [
          {
            type: 'p',
            text: 'Chthonis separates responsibilities across specialized machines rather than asking one workstation to do everything.',
          },
          {
            type: 'fleet-cards',
            items: [
              {
                name: 'Blue',
                alias: 'The Brain',
                roleTag: 'Orchestration & Core Services',
                specs: 'AMD Ryzen 7 8745HS · 32GB DDR5 · 1TB NVMe · Arch Linux',
                desc: 'Primarily headless core node hosting agent orchestration, telemetry timers, and workspace coordination.',
                accent: '#B378FF',
                status: 'ONLINE',
                sprite: '/images/chthonis/blue.webp',
              },
              {
                name: 'Eggs',
                alias: 'Dedicated AI Compute',
                roleTag: 'Local Inference & Development',
                specs: 'Lenovo ThinkStation PGX · NVIDIA GB10 Grace Blackwell · 128GB unified memory',
                desc: 'Compact, dedicated AI workstation for exploring larger local models and inference workloads.',
                accent: '#FF81C8',
                status: 'COMING SOON',
                sprite: '/images/chthonis/eggs.webp',
              },
              {
                name: 'Tessi',
                alias: 'The Powerhouse',
                roleTag: 'GPU Inference & Development',
                specs: 'Intel Core i5 12th Gen · 128GB DDR4 · RTX 3090 24GB · 2TB NVMe',
                desc: 'Former gaming rig repurposed for GPU inference, experiments, and heavy local development at the desk.',
                accent: '#FF81C8',
                status: 'ONLINE',
                sprite: '/images/chthonis/tessi.webp',
              },
              {
                name: 'BubbleForge',
                alias: 'The Wanderer',
                roleTag: 'Portable Development',
                specs: 'Framework Laptop 12 · Intel i5-1334U · 32GB DDR5 · 500GB NVMe · Arch Linux',
                desc: 'Portable daily driver that keeps the full development environment accessible away from the desk.',
                accent: '#A8D8FF',
                status: 'ONLINE',
                sprite: '/images/chthonis/bubble.webp',
              },
              {
                name: 'FishTank',
                alias: 'Shared Storage',
                roleTag: 'Repositories & Backups',
                specs: 'Synology DiskStation DS223j · 2-bay NAS · NFS',
                desc: 'Centralized network storage supporting shared repositories, working assets, and scheduled backups.',
                accent: '#42D9C8',
                status: 'ONLINE',
              },
            ],
          },
          {
            type: 'rack-showcase',
            imageSrc: '/images/chthonis/rack.webp',
            imageAlt: 'Planned 12U DeskPi RackMate T2 rack enclosure and CyberPower UPS illustration',
            title: 'Supporting Infrastructure · Planned 12U Rack Configuration',
            summary:
              'The core nodes and NAS are being consolidated into a **12U DeskPi RackMate T2** enclosure backed by a **GL.iNet Beryl-7** (Wi-Fi 7 / OpenWrt / 2.5GbE), a **TP-Link** switch, a **CyberPower CP1500PFCLCD** UPS sitting alongside the rack, and color-coded patch cabling.',
            cables: [
              { label: 'Violet — Orchestration', color: '#B378FF' },
              { label: 'Pink — AI Compute', color: '#FF81C8' },
              { label: 'Aqua — Storage', color: '#42D9C8' },
              { label: 'Orange — Uplink', color: '#F9AB79' },
              { label: 'White — Management', color: '#E6E4EB' },
            ],
          },
        ],
      },
      {
        heading: '// 04 · MANY MACHINES, ONE SYSTEM',
        blocks: [
          {
            type: 'p',
            text: "These aren't five isolated computers that happen to share Wi-Fi. They are designed for **environment continuity**—so moving from BubbleForge to Tessi doesn't mean reconstructing a workspace.",
          },
          {
            type: 'bullets',
            items: [
              {
                lead: 'Unified Drydock workspace:',
                body: 'A consistent directory layout across Arch machines, paired with NFS-backed shared storage to avoid duplicating working data.',
              },
              {
                lead: 'Local-first overrides:',
                body: 'Machine-local configs accommodate hardware differences without forcing identical setups.',
              },
              {
                lead: 'Private remote access:',
                body: 'Encrypted overlay networking (Tailscale) keeps the fleet accessible without exposing management ports to the public internet.',
              },
            ],
          },
        ],
      },
      {
        heading: '// 05 · THE ROLLING-RELEASE CHALLENGE',
        blocks: [
          {
            type: 'p',
            text: 'Maintaining one Arch laptop by hand is straightforward. Maintaining a multi-machine fleet with different roles—an always-on server, a GPU rig, a laptop, and dedicated AI hardware—is a real systems engineering problem:',
          },
          {
            type: 'bullets',
            items: [
              {
                lead: 'Running vs. installed state:',
                body: "Upgrading a kernel or library on disk doesn't protect a process still running the old binary in memory. Checks have to measure what is actually running.",
              },
              {
                lead: 'Official repos vs. the AUR:',
                body: 'Signed official packages carry Arch Security Tracker metadata; community-maintained AUR `PKGBUILD` recipes carry supply-chain exposure and require read-only inspection before anything is built.',
              },
              {
                lead: 'Breaking upstream configs:',
                body: 'A legitimate release can still break a working desktop—like Hyprland 0.57 dropping `hyprland.conf` for `hyprland.lua`, or a browser update renaming UI classes targeted by custom CSS.',
              },
              {
                lead: 'The deferral trap:',
                body: 'Skipping updates to protect uptime quietly stacks hundreds of pending packages and manual-intervention advisories, making the eventual upgrade far riskier than steady maintenance.',
              },
            ],
          },
        ],
      },
      {
        heading: '// 06 · OBSERVE, REPORT, DIRECT: THE TELEMETRY PIPELINE & THE WARDER',
        blocks: [
          {
            type: 'p',
            text: 'When manual administration stopped scaling across machines, the easy mistake would have been handing an AI agent root SSH access and asking it to keep the fleet updated. Instead, Chthonis applies the same separation of duties as [The Guild](/building/guild)—*AI explains, code decides*—split into four layers:',
          },
          {
            type: 'steps',
            items: [
              {
                lead: 'Deterministic Collectors (zero LLM):',
                body: 'Scheduled read-only Python probes (`SystemdBot`, `ResticBot`, `JournalctlBot`, `ArchBot`, `VendorBot`) collect host state over SSH and deposit schema-validated JSON records (`chthonis.collector/v2`) tied by SHA-256 to raw command output. No model runs shell commands or formats measurements.',
              },
              {
                lead: 'Security Correlation (`TowerDefense`):',
                body: 'A standalone, read-only scanner correlates live fleet inventory—installed packages, running kernels, non-loopback listeners, loaded libraries, and Python environments—against upstream security feeds (CISA KEV, FIRST EPSS, NVD, OSV, Arch Security Tracker, Cloudflare Radar, and device advisories). Every finding is classified as *confirmed affected*, *possibly affected*, *confirmed fixed*, or *unknown*. Unreachable hosts or stale feeds never get an all-clear; they are marked `NOT VERIFIED`.',
              },
              {
                lead: 'Facts, Briefs, and Publishing Gates (The Librarian):',
                body: 'A deterministic compiler (`daily_facts`) distills collector and security deposits into daily fleet facts with zero model involvement. **The Librarian** reads those facts—alongside verbatim upstream release notes and config diffs for watched software (Hyprland, kitty, Waybar, Vivaldi, systemd, restic, zsh)—to draft daily summaries and pre-upgrade impact briefs. Deterministic publishing gates then verify every draft, hard-refusing invented numbers, ungrounded citations, or softened host statuses.',
              },
              {
                lead: 'Supervisory Triage (The Warder):',
                body: "At the top of the loop sits **The Warder**, designed as an advisory Director rather than an autonomous sysadmin. Governed by a single human-edited policy file (`authority.toml`, whose SHA-256 hash is stamped into every decision), The Warder reads the daily report, logs triage decisions into an append-only, hash-chained ledger, and escalates live-host work to me with options and blast radius.",
              },
            ],
          },
          {
            type: 'callout',
            label: '// DESIGN BOUNDARY',
            quote: 'Capability is not authorization.',
            sub: 'Agents can collect context, correlate advisories, and draft migration briefs. Deterministic code validates the evidence, and live machine changes remain behind an explicit human gate.',
            tone: 'vault',
          },
        ],
      },
      {
        heading: '// 07 · THE TRUST MODEL',
        blocks: [
          {
            type: 'p',
            text: 'Running AI agents on personal infrastructure creates three overlapping security surfaces: **infrastructure security** (hosts, storage, private access), **supply-chain security** (package provenance and upstream diffs), and **agentic security** (bounding what an agent can see, write, and request).',
          },
          {
            type: 'p',
            text: 'Wherever possible, Chthonis enforces trust boundaries in code and tooling rather than prompts:',
          },
          {
            type: 'bullets',
            items: [
              {
                lead: 'Read-only by default:',
                body: 'Fleet probes run unprivileged and read-only. `ArchBot` inspects cached `PKGBUILD`s without ever building them; `ResticBot` checks backup password file metadata without ever reading or hashing the secrets.',
              },
              {
                lead: 'Mechanical repository guardrails:',
                body: 'Git pre-commit hooks run automated secret scanning and an append-only immutability guard that blocks modifying or deleting archived reports—even in private repos.',
              },
              {
                lead: 'Explicit human authority:',
                body: "Escalation approvals in The Warder's decision ledger mechanically refuse to execute inside an agent runtime and must be run from my own terminal. Live-host mutations—upgrades, reboots, firewall edits, service restarts, and policy changes—stay strictly human-owned.",
              },
              {
                lead: 'Zero is data:',
                body: 'Instruments report empty results, unreachable hosts, and stale feeds explicitly. Silence is never interpreted as health.',
              },
            ],
          },
        ],
      },
      {
        heading: '// 08 · OPERATIONAL MATURITY & CONTINUITY',
        blocks: [
          {
            type: 'p',
            text: 'Chthonis is a working personal laboratory, not a claim of enterprise-scale automation. Keeping what is live separate from what is still in progress is part of the discipline:',
          },
          {
            type: 'capabilities',
            tone: 'vault',
            items: [
              {
                name: 'Scheduled Restic backups across fleet hosts (FishTank NAS + local Buggout drive)',
                status: 'WORKING',
                note: 'Monitored centrally from Blue; catches stale locks, unmounted targets & missed windows',
              },
              {
                name: 'Deterministic read-only fleet collectors (chthonis.collector/v2) & TowerDefense scanner',
                status: 'WORKING',
                note: 'Running live on systemd timers across Blue, Tessi, and BubbleForge',
              },
              {
                name: "Daily fact compilation, The Librarian's gated fleet reports & upstream upgrade briefs",
                status: 'WORKING',
                note: 'Deterministic publishing gates block invented numbers or softened statuses',
              },
              {
                name: 'Git pre-commit secret scanning & archive immutability guardrails',
                status: 'WORKING',
                note: 'Enforced mechanically on every commit',
              },
              {
                name: "The Warder Phase 1 Advisory Director (authority.toml, hash-chained ledger, Warder's Brief)",
                status: 'EXPERIMENTAL',
                note: 'Tools, policy, and qualification drills built; awaiting live cron activation',
              },
              {
                name: 'Automated backup restore drills & recovery verification',
                status: 'PLANNED',
                note: 'Backups run and freshness is verified; automated restore testing is next',
              },
              {
                name: 'Phase 2 delegated execution & cross-host maintenance bounties',
                status: 'PLANNED',
                note: 'Hard-refused in code until advisory trust is proven',
              },
            ],
          },
        ],
      },
    ],
    related: ['/building/guild', '/building/dotchat', '/thinking/color-contract'],
  },
}

export const ROUTE_SUMMARIES: Record<string, RouteSummary> = {
  '/thinking/care-benchmark': {
    route: '/thinking/care-benchmark',
    section: 'thinking',
    tag: 'THINKING',
    title: 'The CARE Benchmark',
    desc: 'Evaluating whether an AI genuinely listens, exercises sound judgment, and serves the person it helps.',
  },
  '/thinking/interior-exterior-customers': {
    route: '/thinking/interior-exterior-customers',
    section: 'thinking',
    tag: 'THINKING',
    title: 'Interior and Exterior Customers',
    desc: 'Designing AI systems that work for both the models operating within them and the people depending on them.',
  },
  '/thinking/color-contract': {
    route: '/thinking/color-contract',
    section: 'thinking',
    tag: 'THINKING',
    title: 'The Color Contract',
    desc: 'Color as a learned visual vocabulary — one hue, one job per namespace behind visible walls.',
  },
  '/doing/turing': {
    route: '/doing/turing',
    section: 'doing',
    tag: 'DOING // LAB',
    title: 'Turing',
    desc: 'Reasoning is a negotiation, not a field — modeling multi-hop AI interoperability as an adjacent dialect.',
  },
  '/doing/document-processing': {
    route: '/doing/document-processing',
    section: 'doing',
    tag: 'DOING // LAB',
    title: 'Document Processing',
    desc: 'Structured Markdown sidecars, deterministic fidelity verification, and selective section retrieval.',
  },
  '/doing/wirewench': {
    route: '/doing/wirewench',
    section: 'doing',
    tag: 'DOING // WIRE',
    title: 'WireWench',
    desc: 'A Wireshark-inspired investigation into AI API connections, provider routing, inference integrity, and observable evidence.',
  },
  '/building/neraphis': {
    route: '/building/neraphis',
    section: 'building',
    tag: 'BUILDING',
    title: 'Neraphis — Continuity',
    desc: 'Structured MemoryNodes, claim graduation, contextual retrieval, and continuity across models and conversations.',
  },
  '/building/dotchat': {
    route: '/building/dotchat',
    section: 'building',
    tag: 'BUILDING',
    title: '.dotChat — Interaction',
    desc: 'Cascading dotfile configuration, local Vault & Keyring, Runtime Truth, and private multi-device Ghost-Sync.',
  },
  '/building/guild': {
    route: '/building/guild',
    section: 'building',
    tag: 'BUILDING',
    title: 'The Guild — Agency',
    desc: 'Incentive-balanced multi-agent governance, independent verification, append-only ledgers, and Chthonis security intelligence.',
  },
  '/who/chthonis': {
    route: '/who/chthonis',
    section: 'who',
    tag: 'WHO // INFRA',
    title: 'Chthonis — Infrastructure',
    desc: 'Many machines, one environment — Arch Linux fleet, Neon Unicorn visual grammar, deterministic telemetry, and The Warder.',
  },
}

export function statusToneFor(status: CapabilityStatus): SemanticTone {
  switch (status) {
    case 'WORKING':
      return 'media'
    case 'EXPERIMENTAL':
      return 'note'
    case 'PLANNED':
      return 'meta'
  }
}
