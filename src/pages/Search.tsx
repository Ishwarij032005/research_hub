import { Navbar } from '@/components/Navbar';
import { Input } from '@/components/ui/input';
import { useState } from 'react';

const Search = () => {
  const [query, setQuery] = useState('');
  
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Search</h1>
        <Input placeholder="Search papers, events..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
    </div>
  );
};

export default Search;
