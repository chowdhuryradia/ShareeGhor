import React, { useState, useEffect } from 'react';
import SareeCurtain from './components/SareeCurtain';
import Home from './section/Home';
import BridalCollection from './section/BridalCollection';
import CategoryShowcase from './section/CategoryShowcase';
import ChangeLookSection from './section/ChangeLookSection';
import EditorialShowcase from './section/EditorialShowcase';
import BrandFooter from './section/BrandFooter';
import ChatWidget from './components/ChatWidget';
import './App.css';

export default function App() {
  const [showCurtain, setShowCurtain] = useState(() => {
    return !sessionStorage.getItem('sg_curtain_seen');
  });

  useEffect(() => {
    if (showCurtain) {
      sessionStorage.setItem('sg_curtain_seen', 'true');
      const timer = setTimeout(() => {
        setShowCurtain(false);
      }, 3200);
      return () => clearTimeout(timer);
    }
  }, [showCurtain]);

  return (
    <div className="main-wrapper">
      {showCurtain && <SareeCurtain />}
      <Home />
      <BridalCollection />
      <CategoryShowcase />
      <ChangeLookSection />
      <EditorialShowcase />
      <BrandFooter />
      <ChatWidget />
    </div>
  );
}