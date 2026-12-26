

export {};

declare global {
  
  type PromptApiAvailability = 'unavailable' | 'downloadable' | 'downloading' | 'available';

  interface PromptApiMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
    
    prefix?: boolean;
  }

  interface PromptApiJsonSchema {
    type?: 'object' | 'array' | 'string' | 'number' | 'integer' | 'boolean' | 'null';
    description?: string;
    properties?: Record<string, PromptApiJsonSchema>;
    items?: PromptApiJsonSchema;
    required?: string[];
    enum?: string[];
    additionalProperties?: boolean;
  }

  
  interface PromptApiDownloadProgressEvent {
    readonly type: 'downloadprogress';
    
    readonly loaded: number;
  }

  interface PromptApiMonitor {
    addEventListener(
      type: 'downloadprogress',
      listener: (event: PromptApiDownloadProgressEvent) => void,
    ): void;
  }

  interface PromptApiCreateOptions {
    initialPrompts?: PromptApiMessage[];
    monitor?: (monitor: PromptApiMonitor) => void;
    signal?: AbortSignal;
    expectedInputs?: Array<{ type: 'text' | 'image' | 'audio'; languages?: string[] }>;
    expectedOutputs?: Array<{ type: 'text'; languages?: string[] }>;
  }

  interface PromptApiPromptOptions {
    signal?: AbortSignal;
    responseConstraint?: PromptApiJsonSchema;
    omitResponseConstraintInput?: boolean;
  }

  interface PromptApiSession {
    prompt(
      input: string | PromptApiMessage[],
      options?: PromptApiPromptOptions,
    ): Promise<string>;
    promptStreaming(
      input: string | PromptApiMessage[],
      options?: PromptApiPromptOptions,
    ): Promise<ReadableStream<string>>;
    destroy(): void;
    readonly contextWindow?: number;
    readonly contextUsage?: number;
  }

  interface PromptApiStatic {
    availability(options?: unknown): Promise<PromptApiAvailability>;
    create(options?: PromptApiCreateOptions): Promise<PromptApiSession>;
  }

  
  var LanguageModel: PromptApiStatic | undefined;

  interface Window {
    
    ai?: { languageModel?: PromptApiStatic };
  }
}
