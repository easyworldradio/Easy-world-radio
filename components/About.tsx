import React, { useState, useEffect } from 'react';
import Loader from './Loader';

interface AppMetadata {
  name: string;
  description: string;
}

const About: React.FC = () => {
  const [metadata, setMetadata] = useState<AppMetadata | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/metadata.json')
      .then(res => res.json())
      .then(data => {
        setMetadata(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load metadata", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <Loader />;
  }

  if (!metadata) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-light-text-secondary">Could not load application information.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in-up">
      <div className="bg-light-surface rounded-lg p-8 shadow-sm max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-4 text-center text-light-text-primary">{metadata.name}</h1>
        <p className="text-light-text-secondary leading-relaxed text-center">{metadata.description}</p>
      </div>
    </div>
  );
};

export default About;