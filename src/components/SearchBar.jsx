import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useSelector } from 'react-redux';
import { t } from '../utils/i18n';

const SearchBar = ({ large = false }) => {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const language = useSelector((state) => state.ui.language);

  const submit = (event) => {
    event.preventDefault();
    if (!q.trim()) return;
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <form onSubmit={submit} className={`relative ${large ? 'w-full' : 'w-full max-w-xl'}`}>
      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brown/50" size={18} />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t(language, 'search')}
        className={`${large ? 'h-14 rounded-2xl pl-11 text-base shadow-soft' : 'h-11 pl-10'}`}
      />
    </form>
  );
};

export default SearchBar;
