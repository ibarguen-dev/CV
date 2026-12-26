import { Injectable, computed, signal } from '@angular/core';
import {
  AiApplied,
  AiAvailability,
  AiErrorCode,
  AiStatus,
  AIFeature,
  AtsAnalysisData,
  AtsScore,
  ExtractCvData,
  ImproveExperienceData,
  ImproveSummaryData,
  ParsedResume,
  PersonalInfo,
  SkillLevel,
  SuggestSkillsData,
  SuggestedSkill,
  AiSuggestResponse,
} from '../../../shared/model';
import { parseDateToYm } from '../../utils/resume-parser';
import {
  AI_SYSTEM_PROMPTS,
  ATS_ANALYSIS_SCHEMA,
  EXTRACT_CV_SCHEMA,
  JSON_ONLY_INSTRUCTION,
  JSON_ONLY_INSTRUCTION_ATS,
  JSON_ONLY_INSTRUCTION_EXTRACT,
  SUGGEST_SKILLS_SCHEMA,
  buildUserPrompt,
  parseJsonResponse,
  regenerationHint,
} from './ai-prompts';

@Injectable({ providedIn: 'root' })
export class AiService {
  
  private readonly _availability = signal<AiAvailability>('checking');
  private readonly _isBusy = signal(false);
  private readonly _currentFeature = signal<AIFeature | null>(null);
  private readonly _error = signal<string | null>(null);
  private readonly _downloadProgress = signal<number | null>(null);
  private readonly _partialOutput = signal('');

  private controller: AbortController | null = null;

  private availabilityPromise: Promise<AiAvailability> | null = null;

  readonly availability = this._availability.asReadonly();
  readonly isBusy = this._isBusy.asReadonly();
  readonly currentFeature = this._currentFeature.asReadonly();
  readonly error = this._error.asReadonly();
  readonly downloadProgress = this._downloadProgress.asReadonly();

  readonly partialOutput = this._partialOutput.asReadonly();

  readonly isAvailable = computed(() =>
    ['downloadable', 'downloading', 'available'].includes(this._availability()),
  );

  readonly status = computed<AiStatus>(() => ({
    isProcessing: this._isBusy(),
    currentFeature: this._currentFeature(),
    error: this._error(),
    availability: this._availability(),
    downloadProgress: this._downloadProgress(),
  }));

  constructor() {
    void this.checkAvailability();
  }

  checkAvailability(): Promise<AiAvailability> {
    if (!this.availabilityPromise) {
      this.availabilityPromise = this.resolveAvailability();
    }
    return this.availabilityPromise;
  }

  private async resolveAvailability(): Promise<AiAvailability> {
    const api = this.detectApi();
    if (!api) {
      this._availability.set('unavailable');
      return 'unavailable';
    }
    try {
      const state = await api.availability();
      this._availability.set(state);
      return state;
    } catch {
      this._availability.set('unavailable');
      return 'unavailable';
    }
  }

  async enableModel(): Promise<void> {
    const api = this.detectApi();
    if (!api) {
      this._availability.set('unavailable');
      this._error.set(ERR_UNSUPPORTED);
      return;
    }

    this._error.set(null);
    this._downloadProgress.set(0);

    let session: PromptApiSession | undefined;
    try {
      session = await api.create({ monitor: (m) => this.handleDownloadProgress(m) });
      this._availability.set('available');
      this._downloadProgress.set(null);
    } catch (err) {
      const failure = this.toFailure(err);
      if (failure.code !== 'cancelled') this._error.set(failure.message);
      this._availability.set('unavailable');
    } finally {
      session?.destroy();
    }
  }

  async improveSummary(data: ImproveSummaryData, variant = 0): Promise<AiSuggestResponse> {
    const original = typeof data?.currentSummary === 'string' ? data.currentSummary : '';
    const prompt = buildUserPrompt('improve-summary', data) + regenerationHint(variant);
    const result = await this.runText('improve-summary', prompt);
    if (!result.ok) return this.toFailureResponse(result, original);
    return { success: true, original, improved: result.value, suggestions: [] };
  }

  async improveExperience(data: ImproveExperienceData, variant = 0): Promise<AiSuggestResponse> {
    const original = typeof data?.currentDescription === 'string' ? data.currentDescription : '';
    const prompt = buildUserPrompt('improve-experience', data) + regenerationHint(variant);
    const result = await this.runText('improve-experience', prompt);
    if (!result.ok) return this.toFailureResponse(result, original);
    return { success: true, original, improved: result.value, suggestions: [] };
  }

  async suggestSkills(data: SuggestSkillsData, variant = 0): Promise<AiSuggestResponse> {
    const prompt = buildUserPrompt('suggest-skills', data) + regenerationHint(variant);
    const result = await this.runStructured(
      'suggest-skills',
      prompt,
      SUGGEST_SKILLS_SCHEMA,
      JSON_ONLY_INSTRUCTION,
    );
    if (!result.ok) return this.toFailureResponse(result, '');

    const skills = this.toSuggestedSkills(result.value);
    if (!skills.length) {
      return this.toFailureResponse(
        { ok: false, code: 'invalid-json', message: ERR_INVALID_JSON },
        '',
      );
    }
    return {
      success: true,
      original: '',
      improved: '',
      suggestedSkills: skills,
      suggestions: [],
    };
  }

  async analyzeAts(data: AtsAnalysisData, variant = 0): Promise<AiSuggestResponse> {
    const original = typeof data?.resumeText === 'string' ? data.resumeText : '';
    const prompt = buildUserPrompt('ats-analysis', data) + regenerationHint(variant);
    const result = await this.runStructured(
      'ats-analysis',
      prompt,
      ATS_ANALYSIS_SCHEMA,
      JSON_ONLY_INSTRUCTION_ATS,
    );
    if (!result.ok) return this.toFailureResponse(result, original);

    const score = this.toAtsScore(result.value);
    if (!score) {
      return this.toFailureResponse(
        { ok: false, code: 'invalid-json', message: ERR_INVALID_JSON },
        original,
      );
    }
    return {
      success: true,
      original,
      improved: '',
      ats: score,
      score: score.overall,
      suggestions: score.suggestions,
    };
  }

  async extractCv(data: ExtractCvData): Promise<AiSuggestResponse> {
    const original = typeof data?.resumeText === 'string' ? data.resumeText : '';
    const prompt = buildUserPrompt('extract-cv', data);
    const result = await this.runStructured(
      'extract-cv',
      prompt,
      EXTRACT_CV_SCHEMA,
      JSON_ONLY_INSTRUCTION_EXTRACT,
    );
    if (!result.ok) return this.toFailureResponse(result, original);

    const parsed = this.toParsedResume(result.value);
    if (!parsed) {
      return this.toFailureResponse(
        { ok: false, code: 'invalid-json', message: ERR_INVALID_JSON },
        original,
      );
    }

    return {
      success: true,
      original,
      improved: '',
      parsedCv: parsed,
      suggestions: [],
    };
  }

  cancel(): void {
    this.controller?.abort();
  }

  clearError(): void {
    this._error.set(null);
  }

  private detectApi(): PromptApiStatic | null {
    const modern = globalThis.LanguageModel;
    if (modern) return modern;
    const legacy = typeof window !== 'undefined' ? window.ai?.languageModel : undefined;
    return legacy ?? null;
  }

  private handleDownloadProgress(monitor: PromptApiMonitor): void {
    monitor.addEventListener('downloadprogress', (event) => {
      this._downloadProgress.set(event.loaded);
      if (this._availability() === 'checking' || this._availability() === 'downloadable') {
        this._availability.set('downloading');
      }
    });
  }

  private async runText(feature: AIFeature, userPrompt: string): Promise<InternalResult<string>> {
    const api = this.detectApi();
    if (!api) return { ok: false, code: 'unsupported', message: ERR_UNSUPPORTED };

    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;
    this.beginRequest(feature);

    let session: PromptApiSession | undefined;
    try {
      session = await api.create({
        initialPrompts: [{ role: 'system', content: AI_SYSTEM_PROMPTS[feature] }],
        signal: controller.signal,
        monitor: (m) => this.handleDownloadProgress(m),
      });
      this._availability.set('available');
      this._downloadProgress.set(null);

      const text = await this.streamText(session, userPrompt, controller.signal);
      return { ok: true, value: text };
    } catch (err) {
      return this.toFailure(err);
    } finally {
      session?.destroy();
      this.endRequest();
    }
  }

  private async runStructured(
    feature: AIFeature,
    userPrompt: string,
    schema: PromptApiJsonSchema,
    jsonInstruction: string,
  ): Promise<InternalResult<unknown>> {
    const api = this.detectApi();
    if (!api) return { ok: false, code: 'unsupported', message: ERR_UNSUPPORTED };

    
    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;
    this.beginRequest(feature);

    let session: PromptApiSession | undefined;
    try {
      session = await api.create({
        initialPrompts: [{ role: 'system', content: AI_SYSTEM_PROMPTS[feature] }],
        signal: controller.signal,
        monitor: (m) => this.handleDownloadProgress(m),
      });
      this._availability.set('available');
      this._downloadProgress.set(null);

      let raw: string;
      try {
        raw = await session.prompt(userPrompt, {
          signal: controller.signal,
          responseConstraint: schema,
          omitResponseConstraintInput: true,
        });
      } catch (err) {
        if (!isNotSupported(err)) throw err;
        
        raw = await session.prompt(`${userPrompt}\n\n${jsonInstruction}`, {
          signal: controller.signal,
        });
      }

      const parsed = parseJsonResponse<unknown>(raw);
      if (parsed === null) {
        return { ok: false, code: 'invalid-json', message: ERR_INVALID_JSON };
      }
      return { ok: true, value: parsed };
    } catch (err) {
      return this.toFailure(err);
    } finally {
      session?.destroy();
      this.endRequest();
    }
  }

  private async streamText(
    session: PromptApiSession,
    userPrompt: string,
    signal: AbortSignal,
  ): Promise<string> {
    let stream: ReadableStream<string>;
    try {
      stream = await session.promptStreaming(userPrompt, { signal });
    } catch (err) {
      if (!isNotSupported(err)) throw err;
      const raw = await session.prompt(userPrompt, { signal });
      const text = raw.trim();
      this._partialOutput.set(text);
      return text;
    }

    const reader = stream.getReader();
    const decoder = new TextDecoder();
    let full = '';
    let lastFlush = 0;

    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += typeof value === 'string' ? value : decoder.decode(value, { stream: true });

        const now = Date.now();
        if (now - lastFlush > 40) {
          lastFlush = now;
          this._partialOutput.set(full);
        }
      }
    } finally {
      reader.releaseLock();
    }

    this._partialOutput.set(full);
    return full.trim();
  }

  private beginRequest(feature: AIFeature): void {
    this._isBusy.set(true);
    this._currentFeature.set(feature);
    this._error.set(null);
    this._partialOutput.set('');
  }

  private endRequest(): void {
    this._isBusy.set(false);
    this._currentFeature.set(null);
    this.controller = null;
  }

  private toFailure(err: unknown): InternalFailure {
    const name = String((err as { name?: unknown })?.name ?? '');

    if (name === 'NotSupportedError') {
      return { ok: false, code: 'unsupported', message: ERR_UNSUPPORTED };
    }

    if (name === 'QuotaExceededError') {
      const details = (err ?? {}) as { requested?: unknown; contextWindow?: unknown };
      const requested = typeof details.requested === 'number' ? details.requested : null;
      const contextWindow =
        typeof details.contextWindow === 'number' ? details.contextWindow : null;
      const detail =
        requested !== null && contextWindow !== null
          ? ` (pides ${requested} tokens, admite ${contextWindow})`
          : '';
      return {
        ok: false,
        code: 'quota',
        message: `El texto es demasiado largo para el modelo local${detail}. Acorta el CV o divide la solicitud.`,
      };
    }

    if (name === 'AbortError') {
      return { ok: false, code: 'cancelled', message: 'Generación cancelada.' };
    }

    return { ok: false, code: 'unknown', message: ERR_UNKNOWN };
  }

  private toFailureResponse(failure: InternalFailure, original: string): AiSuggestResponse {
    if (failure.code !== 'cancelled') {
      this._error.set(failure.message);
    }
    return {
      success: false,
      original,
      improved: '',
      error: failure.message,
      errorCode: failure.code,
    };
  }

  private toSuggestedSkills(raw: unknown): SuggestedSkill[] {
    if (!raw || typeof raw !== 'object') return [];
    const list = (raw as { skills?: unknown }).skills;
    if (!Array.isArray(list)) return [];

    const out: SuggestedSkill[] = [];
    const seen = new Set<string>();
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const record = item as Record<string, unknown>;
      const name = typeof record['name'] === 'string' ? record['name'].trim() : '';
      if (!name) continue;

      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const levelRaw =
        typeof record['level'] === 'string' ? record['level'].trim().toLowerCase() : '';
      const level = SKILL_LEVELS.includes(levelRaw)
        ? (levelRaw as SkillLevel)
        : ('intermediate' as SkillLevel);
      const category = typeof record['category'] === 'string' ? record['category'].trim() : '';
      const reason = typeof record['reason'] === 'string' ? record['reason'].trim() : '';

      out.push({
        name,
        level,
        category: category || undefined,
        reason: reason || undefined,
      });
    }
    return out;
  }

  private toAtsScore(raw: unknown): AtsScore | null {
    if (!raw || typeof raw !== 'object') return null;
    const record = raw as Record<string, unknown>;
    return {
      overall: clampScore(record['overall']),
      formatScore: clampScore(record['formatScore']),
      contentScore: clampScore(record['contentScore']),
      keywords: toStringArray(record['keywords']),
      missingKeywords: toStringArray(record['missingKeywords']),
      suggestions: toStringArray(record['suggestions']),
    };
  }

  private toParsedResume(raw: unknown): ParsedResume | null {
    if (!raw || typeof raw !== 'object') return null;
    const record = raw as Record<string, unknown>;

    const personalInfo: Partial<PersonalInfo> = {};
    const personal = asRecord(record['personalInfo']);
    for (const key of PERSONAL_KEYS) {
      const value = asString(personal[key]);
      if (value) {
        (personalInfo as Record<string, string>)[key] = value;
      }
    }

    const experiences = asArray(record['experiences'])
      .map((item) => {
        const r = asRecord(item);
        return {
          company: asString(r['company']),
          position: asString(r['position']),
          location: asString(r['location']),
          startDate: toYm(r['startDate']),
          endDate: toYm(r['endDate']) || null,
          isCurrentRole: r['isCurrentRole'] === true || isOngoing(r['endDate']),
          description: asString(r['description']),
        };
      })
      .filter((e) => e.company || e.position);

    const education = asArray(record['education'])
      .map((item) => {
        const r = asRecord(item);
        return {
          institution: asString(r['institution']),
          degree: asString(r['degree']),
          field: asString(r['field']),
          startDate: toYm(r['startDate']),
          endDate: toYm(r['endDate']) || null,
          isCurrent: r['isCurrent'] === true || isOngoing(r['endDate']),
          description: asString(r['description']),
          location: asString(r['location']),
        };
      })
      .filter((e) => e.institution || e.degree);

    const skills = asArray(record['skills'])
      .map((item) => {
        const r = asRecord(item);
        const levelRaw = asString(r['level']).toLowerCase();
        return {
          name: asString(r['name']),
          level: SKILL_LEVELS.includes(levelRaw)
            ? (levelRaw as SkillLevel)
            : ('intermediate' as SkillLevel),
          category: asString(r['category']) || undefined,
        };
      })
      .filter((s) => s.name);

    const languages = asArray(record['languages'])
      .map((item) => {
        const r = asRecord(item);
        return { name: asString(r['name']), level: asString(r['level']) };
      })
      .filter((l) => l.name);

    const projects = asArray(record['projects'])
      .map((item) => {
        const r = asRecord(item);
        return {
          name: asString(r['name']),
          description: asString(r['description']),
          url: asString(r['url']),
          github: asString(r['github']),
          startDate: toYm(r['startDate']),
          endDate: toYm(r['endDate']) || null,
          technologies: asArray(r['technologies']).map(asString).filter(Boolean),
        };
      })
      .filter((p) => p.name);

    const references = asArray(record['references'])
      .map((item) => {
        const r = asRecord(item);
        return {
          name: asString(r['name']),
          position: asString(r['position']),
          company: asString(r['company']),
          relationship: asString(r['relationship']),
          email: asString(r['email']),
          phone: asString(r['phone']),
        };
      })
      .filter((r) => r.name);

    const certifications = asArray(record['certifications'])
      .map((item) => {
        const r = asRecord(item);
        return {
          name: asString(r['name']),
          issuer: asString(r['issuer']),
          date: toYm(r['date']),
          credentialId: asString(r['credentialId']),
          url: asString(r['url']),
        };
      })
      .filter((c) => c.name);

    return {
      personalInfo,
      summary: asString(record['summary']),
      experiences,
      education,
      skills,
      languages,
      projects,
      references,
      certifications,
    };
  }
}

type InternalFailure = { ok: false; code: AiErrorCode; message: string };
type InternalResult<T> = { ok: true; value: T } | InternalFailure;

const ERR_UNSUPPORTED =
  'La IA local no está disponible en este navegador o dispositivo. Requiere Chrome 148+ en escritorio.';
const ERR_INVALID_JSON = 'La IA devolvió una respuesta con formato inválido. Vuelve a intentarlo.';
const ERR_UNKNOWN = 'No se pudo completar la sugerencia de IA.';

const SKILL_LEVELS: readonly string[] = ['beginner', 'intermediate', 'advanced', 'expert'];

const PERSONAL_KEYS = [
  'firstName',
  'lastName',
  'profession',
  'email',
  'phone',
  'city',
  'country',
  'linkedin',
  'github',
  'portfolio',
] as const;

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function toYm(value: unknown): string {
  const raw = asString(value);
  if (!raw) return '';
  if (isOngoing(raw)) return '';
  return parseDateToYm(raw) ?? '';
}


function isOngoing(value: unknown): boolean {
  return /actualidad|presente|hoy|actual|vigente/i.test(asString(value));
}


function clampScore(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.min(100, Math.max(0, Math.round(n)));
}


function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((v) => (typeof v === 'string' ? v.trim() : '')).filter((v) => v.length > 0);
}


function isNotSupported(err: unknown): boolean {
  return String((err as { name?: unknown })?.name ?? '') === 'NotSupportedError';
}
