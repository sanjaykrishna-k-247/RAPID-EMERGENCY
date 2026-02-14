import { useState, useCallback } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import CallHistory from './components/CallHistory';
import ArchitectureView from './components/ArchitectureView';
import AnalyticsView from './components/AnalyticsView';
import UnitStatusView from './components/UnitStatusView';
import RiskCommandView from './components/RiskCommandView';
import CaseResolutionView from './components/CaseResolutionView';
import ProtocolDashboard from './components/ProtocolDashboard';
import SurveillanceView from './components/SurveillanceView';
import useWebSocket from './hooks/useWebSocket';
import useTriageData from './hooks/useTriageData';
import './App.css';

export default function App() {
    const [activeView, setActiveView] = useState('dashboard');
    const { connected, messages, connect, disconnect, sendTextChunk, sendMessage, endCall, clearMessages } = useWebSocket();
    const { triageData, reset, startCall, endCallState } = useTriageData(messages);

    const handleStartCall = useCallback(() => {
        reset();
        clearMessages();
        connect();
        // Small delay to ensure WS is connected
        setTimeout(() => startCall(), 300);
    }, [connect, reset, clearMessages, startCall]);

    const handleEndCall = useCallback(() => {
        endCall();
        endCallState();
        setTimeout(() => disconnect(), 500);
    }, [endCall, endCallState, disconnect]);

    const handleDispatch = useCallback((service) => {
        toast.success(`🚨 Dispatching ${service}!`, {
            position: 'top-right', autoClose: 3000,
            theme: 'dark',
            style: { background: '#111827', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981' },
        });
    }, []);

    const renderView = () => {
        switch (activeView) {
            case 'dashboard':
            case 'active-calls':
                return (
                    <Dashboard
                        triageData={triageData}
                        wsConnected={connected}
                        callActive={triageData.callActive}
                        sendTextChunk={sendTextChunk}
                        sendMessage={sendMessage}
                        onStartCall={handleStartCall}
                        onEndCall={handleEndCall}
                        onDispatch={handleDispatch}
                    />
                );
            case 'history':
                return <CallHistory />;
            case 'analytics':
                return <AnalyticsView />;
            case 'units':
                return <UnitStatusView />;
            case 'risk':
                return <RiskCommandView />;
            case 'resolution':
                return <CaseResolutionView />;
            case 'protocols':
                return <ProtocolDashboard priorityData={triageData.priority} entities={triageData.entities} />;
            case 'surveillance':
                return <SurveillanceView />;
            default:
                return <Dashboard triageData={triageData} wsConnected={connected} callActive={triageData.callActive} />;
        }
    };

    return (
        <div className="app-container">
            <Header
                callActive={triageData.callActive}
                isProcessing={triageData.isProcessing}
            />
            <div className="main-layout">
                <Sidebar
                    activeView={activeView}
                    onViewChange={setActiveView}
                    callCount={triageData.callActive ? 1 : 0}
                />
                <main className="content-area">
                    {renderView()}
                </main>
            </div>
            <ToastContainer
                pauseOnFocusLoss={false}
                pauseOnHover={false}
                theme="dark"
                toastStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-standard)', color: 'var(--text-standard)' }}
            />
        </div>
    );
}
