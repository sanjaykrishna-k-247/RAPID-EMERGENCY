import { FiActivity, FiMessageSquare } from 'react-icons/fi';
import TranscriptionViewer from './TranscriptionViewer';
import TriageCard from './TriageCard';
import LiveMap from './LiveMap';
import AICoach from './AICoach';
import ConfidenceDashboard from './ConfidenceDashboard';
import CallSimulator from './CallSimulator';
import AudioWaveform from './AudioWaveform';
import AlertFlags from './AlertFlags';
import DispatchConsole from './DispatchConsole';

export default function Dashboard({ triageData, wsConnected, callActive, sendTextChunk, sendMessage, onStartCall, onEndCall, onDispatch }) {
    const { transcription, classification, emotion, priority, routing,
        entities, summary, confidence, isProcessing, callStartTime, instructions, sentiment_history } = triageData;

    return (
        <div className="command-grid">
            {/* LEFT COLUMN — Ingestion & Monitoring */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', overflow: 'hidden' }}>
                <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <FiMessageSquare size={16} color="var(--accent-primary)" />
                        <span className="tech-label">VOICE_INGESTION_STREAM</span>
                    </div>
                    <TranscriptionViewer transcription={transcription} isProcessing={isProcessing} />
                </div>

                <div className="glass-card" style={{ height: '140px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <FiActivity size={14} color="var(--accent-tactical-blue)" />
                        <span className="tech-label">SIGNAL_ANALYSIS</span>
                    </div>
                    <div style={{ flex: 1, padding: '0 16px' }}>
                        <AudioWaveform active={isProcessing} />
                    </div>
                </div>

                <AlertFlags
                    riskFlags={priority.risk_flags}
                    entities={entities}
                />
            </div>

            {/* CENTER COLUMN — Intelligence & Analysis */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', overflow: 'hidden' }}>
                <TriageCard
                    classification={classification}
                    priority={priority}
                    routing={routing}
                    entities={entities}
                    summary={summary}
                    sentiment_history={sentiment_history}
                />

                <AICoach
                    instructions={instructions}
                    emergencyType={classification.emergency_types?.[0]}
                />
            </div>

            {/* RIGHT COLUMN — Decisions & Operations */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
                <div style={{ height: '200px' }}>
                    <LiveMap
                        location={entities.location}
                        coordinates={entities.coordinates}
                        emergencyType={classification.emergency_types?.[0]}
                    />
                </div>

                <DispatchConsole onDispatch={onDispatch} recommended={triageData.routing.service_type} />

                <ConfidenceDashboard
                    confidence={confidence}
                    transcription={transcription}
                    classification={classification}
                    emotion={emotion}
                />

                <CallSimulator
                    onStartCall={onStartCall}
                    onEndCall={onEndCall}
                    callActive={callActive}
                    wsConnected={wsConnected}
                    sendTextChunk={sendTextChunk}
                    sendMessage={sendMessage}
                />
            </div>
        </div>
    );
}
