import React from 'react';
import Header from './Header';
import Footer from './Footer';

const Layout = ({ children, activeUser, micStatus, micEnabled = true, onSimulateNoise, onTriggerError }) => {
    return (
        <div className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header activeUser={activeUser} micStatus={micStatus} micEnabled={micEnabled} />
            <main style={{ flex: 1, position: 'relative' }}>
                {children}
            </main>
            <Footer onSimulateNoise={onSimulateNoise} onTriggerError={onTriggerError} />
        </div>
    );
};

export default Layout;
