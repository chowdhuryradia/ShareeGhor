import React from 'react';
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
  return (
    <div className="main-wrapper">
      <SareeCurtain />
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