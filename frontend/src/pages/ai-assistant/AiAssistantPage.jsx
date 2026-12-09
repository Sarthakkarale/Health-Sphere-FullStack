import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { PageHeader } from '../../components/common/UiPrimitives';
import {
  Bot,
  Sparkles,
  AlertTriangle,
  ShieldAlert,
  Stethoscope,
  CheckCircle2,
  RotateCcw,
  PhoneCall,
  CalendarPlus
} from 'lucide-react';

const QUICK_PROMPTS = [
  'Persistent throbbing headache on right side with sensitivity to light',
  'Chest tightness and shortness of breath after climbing stairs',
  'Sharp pain in lower right abdomen with nausea and fever',
  'Swollen ankle painful to bear weight after sports injury',
  'Dry cough, mild fever, sore throat and body aches for 3 days'
];

export default function AiAssistantPage() {
  const [prompt, setPrompt] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleAnalyze = async (textToAnalyze) => {
    const input = textToAnalyze || prompt;
    if (!input.trim()) return;

    setAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const data = await api.analyzeSymptoms(input.trim());
      setResult(data);
    } catch (err) {
      setError(err.message || 'AI Symptom Analysis service is temporarily unavailable.');
    } finally {
      setAnalyzing(false);
    }
  };

  const getSeverityBadge = (sev) => {
    switch ((sev || '').toUpperCase()) {
      case 'EMERGENCY': return 'badge-danger';
      case 'SEVERE': return 'badge-danger';
      case 'MODERATE': return 'badge-warning';
      case 'MILD':
      default: return 'badge-success';
    }
  };

  const severity = result?.severityLevel || result?.severity || 'Moderate';
  const condition = result?.predictedCondition || result?.condition || 'Clinical Evaluation';
  const isHealthRelated = result?.healthRelated !== false;

  return (
    <div className="page-wrapper" style={{ maxWidth: '980px' }}>
      <PageHeader
        breadcrumbs={[{ label: 'Clinical' }, { label: 'AI Symptom Triage' }]}
        title="AI Health Assistant & Symptom Triage"
        subtitle="Describe symptoms in plain language to evaluate triage urgency, potential causes, and recommended next steps."
      />

      {/* Input Card */}
      <div className="card" style={{ padding: '1.65rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <span className="badge badge-indigo"><Bot size={12} /> Clinical Heuristic Triage</span>
        </div>

        <label className="form-label" htmlFor="ai-prompt" style={{ display: 'block', marginBottom: '0.45rem' }}>
          Describe your symptoms
        </label>
        <textarea
          id="ai-prompt"
          rows={4}
          className="form-textarea"
          placeholder="e.g. I have had a fever for 2 days with body ache, chills, and fatigue..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          style={{ marginBottom: '1rem' }}
        />

        <div style={{ marginBottom: '1.25rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
            Example Symptom Cases
          </div>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {QUICK_PROMPTS.map((qp, idx) => (
              <button
                key={idx}
                type="button"
                className="hs-pill"
                onClick={() => {
                  setPrompt(qp);
                  handleAnalyze(qp);
                }}
              >
                {qp.slice(0, 44)}...
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => handleAnalyze()}
          disabled={analyzing || !prompt.trim()}
          className="btn btn-ai btn-lg"
          style={{ width: '100%' }}
        >
          {analyzing ? (
            <>
              <div className="spinner" style={{ width: '18px', height: '18px', borderColor: 'rgba(255,255,255,0.3)', borderTopColor: '#FFFFFF' }} />
              <span>Analyzing Symptoms...</span>
            </>
          ) : (
            <>
              <Sparkles size={17} />
              <span>Analyze Symptoms & Recommend Care</span>
            </>
          )}
        </button>
      </div>

      {error && <div className="hs-alert hs-alert-error">{error}</div>}

      {/* Result */}
      {result && !isHealthRelated && (
        <div className="hs-alert hs-alert-warning">
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <span>{result.rejectionMessage || 'Please describe health or medical symptoms so the triage engine can assist you.'}</span>
        </div>
      )}

      {result && isHealthRelated && (
        <div className="card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', paddingBottom: '1.15rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                Predicted Clinical Indicator
              </div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)' }}>{condition}</h2>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span className={`badge ${getSeverityBadge(severity)}`} style={{ fontSize: '0.82rem', padding: '0.35rem 0.75rem' }}>
                {severity} Triage
              </span>
              {result.confidenceScore && (
                <span className="badge badge-neutral">Confidence: {result.confidenceScore}</span>
              )}
            </div>
          </div>

          {result.overview && (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.65, marginBottom: '1.25rem' }}>
              {result.overview}
            </p>
          )}

          {result.detectedSymptoms?.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                Detected Symptoms
              </div>
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                {result.detectedSymptoms.map((s, i) => (
                  <span key={i} className="badge badge-primary">{s}</span>
                ))}
              </div>
            </div>
          )}

          <div className="grid-cols-2" style={{ gap: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ background: 'var(--bg-subtle)', padding: '1.1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.55rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} color="var(--color-success)" /> Recommended Actions
              </h4>
              {Array.isArray(result.recommendedActions) && result.recommendedActions.length > 0 ? (
                <ul style={{ paddingLeft: '1.1rem', fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {result.recommendedActions.map((act, i) => <li key={i}>{act}</li>)}
                </ul>
              ) : (
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Schedule a formal consultation with an appropriate clinician.
                </p>
              )}
            </div>

            <div style={{ background: 'var(--bg-subtle)', padding: '1.1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.55rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <ShieldAlert size={16} color="var(--color-warning)" /> Precautions & Warning Signs
              </h4>
              {Array.isArray(result.precautions) && result.precautions.length > 0 ? (
                <ul style={{ paddingLeft: '1.1rem', fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {result.precautions.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              ) : (
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Seek emergency care immediately if symptoms rapidly escalate.
                </p>
              )}
            </div>
          </div>

          {result.whenToSeeDoctor && (
            <div className="hs-alert hs-alert-info">
              <Stethoscope size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span><strong>When to see a doctor:</strong> {result.whenToSeeDoctor}</span>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Link to="/doctors" className="btn btn-primary">
              <CalendarPlus size={15} /> Find a Specialist
            </Link>
            {severity.toUpperCase() === 'EMERGENCY' && (
              <Link to="/emergency" className="btn btn-danger">
                <PhoneCall size={15} /> Emergency Centers
              </Link>
            )}
            <button
              type="button"
              onClick={() => { setPrompt(''); setResult(null); }}
              className="btn btn-secondary"
            >
              <RotateCcw size={15} /> New Assessment
            </button>
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="hs-alert hs-alert-warning" style={{ marginBottom: 0 }}>
        <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
        <span style={{ fontSize: '0.8rem', lineHeight: 1.55 }}>
          <strong>Clinical Informational Disclaimer:</strong> Health-Sphere AI Triage provides informational guidance only and does not substitute professional medical diagnosis or emergency services. For life-threatening symptoms, call 112 / 108 / 911 immediately.
        </span>
      </div>
    </div>
  );
}
