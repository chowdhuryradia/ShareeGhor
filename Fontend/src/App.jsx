import React from 'react';
import SareeCurtain from './components/SareeCurtain';
import Home from './section/Home';
import BridalCollection from './section/BridalCollection';
import './App.css';

export default function App() {
  return (
    <div className="main-wrapper">
      <SareeCurtain />
      <Home />
      <BridalCollection />
    </div>
  );
}