import React from 'react';
import '../styles/BackgroundAnimation.css';

const BackgroundAnimation = () => {
  return (
    <div className="background-container">
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3 blob-pink"></div>
      <div className="blob blob-4"></div>
      <div className="blob blob-5"></div>
      <div className="background-overlay"></div>
    </div>
  );
};

export default BackgroundAnimation;
