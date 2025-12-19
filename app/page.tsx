'use client';

import { useState, useEffect, useCallback, memo, useRef, useMemo } from 'react';
import { countries, CountryConfig } from '@/lib/countryData';
import {
  generateName,
  generateBirthday,
  generatePhone,
  generatePassword,
  generateEmail,
  getCountryConfig,
  getAllDomains
} from '@/lib/generator';

interface UserInfo {
  firstName: string;
  lastName: string;
  birthday: string;
  phone: string;
  password: string;
  email: string;
}

const ICON_PATHS: Record<string, React.ReactElement> = {
  check: <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>,
  chevronRight: <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>,
  close: <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>,
  refresh: <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>,
  search: <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>,
  inbox: <path d="M19 3H4.99c-1.11 0-1.98.89-1.98 2L3 19c0 1.1.89 2 1.99 2H19c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 12h-4c0 1.66-1.35 3-3 3s-3-1.34-3-3H4.99V5H19v10z"/>,
  copy: <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>,
  globe: <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2 0-.68.07-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95c-.96 1.65-2.49 2.93-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z"/>,
  sparkle: <path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z"/>
};

const Icon = memo(({ name, className = "w-6 h-6" }: { name: string; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">{ICON_PATHS[name]}</svg>
));
Icon.displayName = 'Icon';

// 涟漪效果组件
const Ripple = memo(({ x, y }: { x: number; y: number }) => (
  <span
    className="absolute rounded-full bg-white/30 pointer-events-none animate-ripple"
    style={{
      left: x,
      top: y,
      width: 20,
      height: 20,
      transform: 'translate(-50%, -50%)',
    }}
  />
));
Ripple.displayName = 'Ripple';

// 优化的 InfoRow 组件 - 添加涟漪效果
const InfoRow = memo(({ label, value, onCopy, isCopied, showBorder = true }: {
  label: string;
  value: string;
  onCopy: () => void;
  isCopied: boolean;
  showBorder?: boolean;
}) => {
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);
  const rippleIdRef = useRef(0);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = rippleIdRef.current++;

    setRipples(prev => [...prev, { x, y, id }]);
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== id));
    }, 600);

    onCopy();
  };

  return (
    <div className={`${showBorder ? 'border-b border-[#E4E6EB]' : ''}`}>
      <button
        onClick={handleClick}
        className="w-full flex items-center justify-between py-4 px-4 hover:bg-[#F7F8FA] active:bg-[#E4E6EB] transition-all duration-150 touch-manipulation relative overflow-hidden group"
      >
        <span className="text-[15px] font-semibold text-[#65676B] z-10">{label}</span>
        <div className="flex items-center gap-2 min-w-0 flex-1 justify-end overflow-hidden z-10">
          <div className="relative w-full flex justify-end">
            <span
              className={`text-[15px] font-medium text-[#050505] truncate transition-all duration-300 ${
                isCopied ? 'opacity-0 translate-x-3 scale-95' : 'opacity-100 translate-x-0 scale-100'
              }`}
            >
              {value || '---'}
            </span>
            <div
              className={`absolute right-0 flex items-center gap-1.5 transition-all duration-300 ${
                isCopied ? 'opacity-100 translate-x-0 scale-100' : 'opacity-0 translate-x-3 scale-95 pointer-events-none'
              }`}
            >
              <Icon name="check" className="w-5 h-5 text-[#1877F2]" />
              <span className="text-[15px] font-bold text-[#1877F2] whitespace-nowrap">已复制</span>
            </div>
          </div>
        </div>
        {ripples.map(ripple => (
          <Ripple key={ripple.id} x={ripple.x} y={ripple.y} />
        ))}
      </button>
    </div>
  );
});
InfoRow.displayName = 'InfoRow';

// 优化的 Modal 组件 - 更流畅的动画
const Modal = memo(({ isOpen, onClose, title, children }: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) => {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setIsAnimating(true);
    } else {
      document.body.style.overflow = '';
      setTimeout(() => setIsAnimating(false), 300);
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen && !isAnimating) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${
        isOpen ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />
      <div
        className={`relative w-full max-w-md bg-white rounded-2xl shadow-2xl max-h-[85vh] flex flex-col transition-all duration-300 ${
          isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-4'
        }`}
        style={{
          boxShadow: '0 24px 48px rgba(0,0,0,.15), 0 12px 24px rgba(0,0,0,.1)'
        }}
      >
        <div className="flex items-center justify-between p-5 border-b border-[#E4E6EB]">
          <h2 className="text-xl font-bold text-[#050505]">{title}</h2>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center hover:bg-[#F2F3F5] active:bg-[#E4E6EB] rounded-full transition-all duration-150 touch-manipulation hover:scale-105 active:scale-95"
          >
            <Icon name="close" className="w-6 h-6 text-[#65676B]" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {children}
        </div>
      </div>
    </div>
  );
});
Modal.displayName = 'Modal';

// 优化的 ListItem - 添加涟漪效果
const ListItem = memo(({ label, isSelected, onClick }: {
  label: string;
  isSelected: boolean;
  onClick: () => void;
}) => {
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);
  const rippleIdRef = useRef(0);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = rippleIdRef.current++;

    setRipples(prev => [...prev, { x, y, id }]);
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== id));
    }, 600);

    onClick();
  };

  return (
    <button
      onClick={handleClick}
      className={`w-full flex items-center justify-between px-5 py-4 transition-all duration-150 touch-manipulation relative overflow-hidden group ${
        isSelected
          ? 'bg-[#E7F3FF] hover:bg-[#D8EBFF]'
          : 'hover:bg-[#F7F8FA] active:bg-[#E4E6EB]'
      }`}
    >
      <span className={`text-[15px] transition-all duration-150 z-10 ${
        isSelected ? 'font-bold text-[#1877F2]' : 'font-normal text-[#050505]'
      }`}>
        {label}
      </span>
      {isSelected && (
        <Icon name="check" className="w-6 h-6 text-[#1877F2] z-10 animate-scale-in" />
      )}
      {ripples.map(ripple => (
        <Ripple key={ripple.id} x={ripple.x} y={ripple.y} />
      ))}
    </button>
  );
});
ListItem.displayName = 'ListItem';

const CountryList = memo(({ countries, selectedCode, onSelect }: {
  countries: CountryConfig[];
  selectedCode: string;
  onSelect: (c: CountryConfig) => void;
}) => (
  <div className="divide-y divide-[#E4E6EB]">
    {countries.map((country) => (
      <ListItem
        key={country.code}
        label={country.name}
        isSelected={selectedCode === country.code}
        onClick={() => onSelect(country)}
      />
    ))}
  </div>
));
CountryList.displayName = 'CountryList';

const DomainList = memo(({ allDomains, selectedDomain, onSelect }: {
  allDomains: string[];
  selectedDomain: string;
  onSelect: (d: string) => void;
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [displayCount, setDisplayCount] = useState(50);

  const filteredDomains = useMemo(() => {
    if (!searchQuery) return allDomains;
    return allDomains.filter(d => d.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [allDomains, searchQuery]);

  const displayedDomains = useMemo(() => {
    return filteredDomains.slice(0, displayCount);
  }, [filteredDomains, displayCount]);

  useEffect(() => {
    setDisplayCount(50);
  }, [searchQuery]);

  return (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-[#E4E6EB] shrink-0">
        <div className="relative">
          <Icon name="search" className="w-5 h-5 text-[#8A8D91] absolute left-4 top-1/2 -translate-y-1/2 z-10" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索域名"
            className="w-full pl-12 pr-4 py-3 bg-[#F0F2F5] rounded-full text-[15px] outline-none border-2 border-transparent focus:border-[#1877F2] focus:bg-white transition-all duration-200 placeholder-[#8A8D91] text-[#050505]"
          />
        </div>
      </div>
      <div className="divide-y divide-[#E4E6EB] overflow-y-auto flex-1">
        {!searchQuery && (
          <ListItem
            label="随机域名"
            isSelected={selectedDomain === 'random'}
            onClick={() => onSelect('random')}
          />
        )}
        {displayedDomains.map((domain) => (
          <ListItem
            key={domain}
            label={domain}
            isSelected={selectedDomain === domain}
            onClick={() => onSelect(domain)}
          />
        ))}
        {displayCount < filteredDomains.length && (
          <div className="sticky bottom-0 bg-white border-t border-[#E4E6EB] text-center py-4">
            <button
              onClick={() => setDisplayCount(prev => Math.min(prev + 50, filteredDomains.length))}
              className="text-[#1877F2] text-[15px] font-bold hover:underline touch-manipulation transition-all duration-150 hover:scale-105 active:scale-95"
            >
              加载更多
            </button>
          </div>
        )}
        {filteredDomains.length === 0 && (
          <div className="text-center py-16 text-[#8A8D91] text-[15px]">
            无匹配结果
          </div>
        )}
      </div>
    </div>
  );
});
DomainList.displayName = 'DomainList';

export default function MetaStyleGenerator() {
  const [selectedCountry, setSelectedCountry] = useState<CountryConfig>(countries[0]);
  const [selectedDomain, setSelectedDomain] = useState<string>('random');
  const [userInfo, setUserInfo] = useState<UserInfo>({
    firstName: '', lastName: '', birthday: '', phone: '', password: '', email: ''
  });
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [showDomainModal, setShowDomainModal] = useState(false);
  const [ipInfo, setIpInfo] = useState({ ip: '...', country: 'US' });
  const [isInitialized, setIsInitialized] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const copyTimerRef = useRef<NodeJS.Timeout | null>(null);

  const copyToClipboard = useCallback(async (text: string, label: string) => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    setCopiedField(label);

    try {
      await navigator.clipboard.writeText(text);
      copyTimerRef.current = setTimeout(() => setCopiedField(null), 2000);
    } catch (e) {
      console.error(e);
      copyTimerRef.current = setTimeout(() => setCopiedField(null), 1000);
    }
  }, []);

  const generate = useCallback(() => {
    setIsGenerating(true);
    setCopiedField(null);

    setTimeout(() => {
      try {
        const { firstName, lastName } = generateName(selectedCountry.code);
        const birthday = generateBirthday();
        const phone = generatePhone(selectedCountry);
        const password = generatePassword();
        const customDomain = selectedDomain === 'random' ? undefined : selectedDomain;
        const email = generateEmail(firstName, lastName, customDomain);
        setUserInfo({ firstName, lastName, birthday, phone, password, email });
      } catch (error) {
        console.error(error);
      }
      setIsGenerating(false);
    }, 400);
  }, [selectedCountry, selectedDomain]);

  const handleInboxClick = useCallback(() => {
    const emailName = userInfo.email.split('@')[0];
    window.open(`https://yopmail.net/?login=${emailName}`, '_blank');
  }, [userInfo.email]);

  useEffect(() => {
    let isMounted = true;
    const initializeApp = async () => {
      try {
        const response = await fetch('/api/ip-info');
        const data = await response.json();
        if (!isMounted) return;
        setIpInfo({ ip: data.ip || '未知', country: data.country || 'US' });
        if (data.country && data.accurate) {
          const detectedCountry = getCountryConfig(data.country);
          if (detectedCountry) setSelectedCountry(detectedCountry);
        }
        setIsInitialized(true);
      } catch (error) {
        if (isMounted) {
          setIpInfo({ ip: '检测失败', country: 'US' });
          setIsInitialized(true);
        }
      }
    };
    initializeApp();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (isInitialized && !userInfo.firstName) {
      generate();
    }
  }, [isInitialized, userInfo.firstName, generate]);

  useEffect(() => {
    if (isInitialized && userInfo.firstName) generate();
  }, [selectedCountry.code]);

  const allDomains = useMemo(() => getAllDomains(), []);
  const displayDomain = selectedDomain === 'random' ? '随机' : selectedDomain;

  const handleCountrySelect = useCallback((country: CountryConfig) => {
    setSelectedCountry(country);
    setShowCountryModal(false);
  }, []);

  const handleDomainSelect = useCallback((domain: string) => {
    setSelectedDomain(domain);
    setShowDomainModal(false);

    if (userInfo.email) {
      const emailPrefix = userInfo.email.split('@')[0];
      const customDomain = domain === 'random' ? undefined : domain;
      const newEmail = customDomain
        ? `${emailPrefix}@${customDomain}`
        : generateEmail(userInfo.firstName, userInfo.lastName);

      setUserInfo(prev => ({ ...prev, email: newEmail }));
    }
  }, [userInfo.email, userInfo.firstName, userInfo.lastName]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F0F2F5] to-[#E4E6EB]">
      {/* Header - 增强阴影效果 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E4E6EB] shadow-sm">
        <div className="flex items-center justify-between px-4 h-16">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#1877F2] to-[#0D65D9] rounded-full flex items-center justify-center shadow-lg">
              <Icon name="sparkle" className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-[#1877F2] to-[#0D65D9] bg-clip-text text-transparent">
              脸书小助手
            </h1>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-br from-[#E7F3FF] to-[#D8EBFF] rounded-full shadow-sm">
            <div className="w-2 h-2 rounded-full bg-[#42B72A] animate-pulse-slow shadow-lg shadow-green-500/50" />
            <span className="text-xs font-bold text-[#050505]">{ipInfo.ip}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        {!isInitialized ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-[#E4E6EB] border-t-[#1877F2] rounded-full animate-spin" />
              <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-[#1877F2]/30 rounded-full animate-spin-slow" />
            </div>
            <p className="mt-6 text-[15px] text-[#65676B] font-medium">正在初始化...</p>
          </div>
        ) : (
          <>
            {/* Info Card - 增强设计 */}
            <div
              className={`bg-white rounded-2xl transition-all duration-400 shadow-lg ${
                isGenerating
                  ? 'opacity-60 scale-[0.98] shadow-md'
                  : 'opacity-100 scale-100 hover:shadow-xl'
              }`}
            >
              <InfoRow label="姓氏" value={userInfo.lastName} onCopy={() => copyToClipboard(userInfo.lastName, '姓氏')} isCopied={copiedField === '姓氏'} />
              <InfoRow label="名字" value={userInfo.firstName} onCopy={() => copyToClipboard(userInfo.firstName, '名字')} isCopied={copiedField === '名字'} />
              <InfoRow label="生日" value={userInfo.birthday} onCopy={() => copyToClipboard(userInfo.birthday, '生日')} isCopied={copiedField === '生日'} />
              <InfoRow label="手机号" value={userInfo.phone} onCopy={() => copyToClipboard(userInfo.phone, '手机号')} isCopied={copiedField === '手机号'} />
              <InfoRow label="密码" value={userInfo.password} onCopy={() => copyToClipboard(userInfo.password, '密码')} isCopied={copiedField === '密码'} />

              <div className="p-5 space-y-3">
                <button
                  onClick={() => copyToClipboard(userInfo.email, '邮箱')}
                  className="w-full flex items-center justify-between py-3.5 px-4 hover:bg-[#F7F8FA] active:bg-[#E4E6EB] rounded-xl transition-all duration-150 touch-manipulation relative overflow-hidden group"
                >
                  <span className="text-[15px] font-semibold text-[#65676B] z-10">邮箱</span>
                  <div className="flex items-center gap-2 min-w-0 flex-1 justify-end overflow-hidden z-10">
                    <div className="relative w-full flex justify-end">
                      <span
                        className={`text-[15px] font-medium text-[#050505] truncate transition-all duration-300 ${
                          copiedField === '邮箱' ? 'opacity-0 translate-x-3 scale-95' : 'opacity-100 translate-x-0 scale-100'
                        }`}
                      >
                        {userInfo.email}
                      </span>
                      <div
                        className={`absolute right-0 flex items-center gap-1.5 transition-all duration-300 ${
                          copiedField === '邮箱' ? 'opacity-100 translate-x-0 scale-100' : 'opacity-0 translate-x-3 scale-95 pointer-events-none'
                        }`}
                      >
                        <Icon name="check" className="w-5 h-5 text-[#1877F2]" />
                        <span className="text-[15px] font-bold text-[#1877F2] whitespace-nowrap">已复制</span>
                      </div>
                    </div>
                  </div>
                </button>

                <button
                  onClick={handleInboxClick}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-[#F0F2F5] hover:bg-[#E4E6EB] active:bg-[#D8DADF] rounded-xl transition-all duration-150 touch-manipulation font-bold text-[15px] text-[#050505] hover:scale-[1.02] active:scale-[0.98] shadow-sm"
                >
                  <Icon name="inbox" className="w-5 h-5 text-[#050505]" />
                  <span>查看收件箱</span>
                </button>
              </div>
            </div>

            {/* Generate Button - 增强设计 */}
            <button
              onClick={generate}
              disabled={isGenerating}
              className={`w-full py-4 bg-gradient-to-r from-[#1877F2] to-[#0D65D9] hover:from-[#166FE5] hover:to-[#0C5EC8] active:from-[#1567D3] active:to-[#0B56B7] rounded-2xl transition-all duration-200 flex items-center justify-center gap-3 touch-manipulation font-bold text-base text-white shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                isGenerating ? '' : 'hover:-translate-y-0.5'
              }`}
            >
              <Icon name="refresh" className={`w-6 h-6 text-white transition-transform duration-500 ${
                isGenerating ? 'animate-spin' : ''
              }`} />
              <span className="text-lg">{isGenerating ? '生成中...' : '生成新身份'}</span>
            </button>

            {/* Settings Card - 增强设计 */}
            <div className="bg-white rounded-2xl divide-y divide-[#E4E6EB] shadow-lg hover:shadow-xl transition-shadow duration-300">
              <button
                onClick={() => setShowCountryModal(true)}
                className="w-full flex items-center justify-between p-5 hover:bg-[#F7F8FA] active:bg-[#E4E6EB] transition-all duration-150 touch-manipulation relative overflow-hidden group first:rounded-t-2xl"
              >
                <div className="flex items-center gap-3 z-10">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#E7F3FF] to-[#D8EBFF] rounded-full flex items-center justify-center">
                    <Icon name="globe" className="w-5 h-5 text-[#1877F2]" />
                  </div>
                  <span className="text-[15px] font-bold text-[#050505]">地区</span>
                </div>
                <div className="flex items-center gap-2 z-10">
                  <span className="text-[15px] text-[#65676B] font-medium">{selectedCountry.name}</span>
                  <Icon name="chevronRight" className="w-5 h-5 text-[#8A8D91]" />
                </div>
              </button>

              <button
                onClick={() => setShowDomainModal(true)}
                className="w-full flex items-center justify-between p-5 hover:bg-[#F7F8FA] active:bg-[#E4E6EB] transition-all duration-150 touch-manipulation relative overflow-hidden group last:rounded-b-2xl"
              >
                <div className="flex items-center gap-3 z-10">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#E7F3FF] to-[#D8EBFF] rounded-full flex items-center justify-center">
                    <Icon name="inbox" className="w-5 h-5 text-[#1877F2]" />
                  </div>
                  <span className="text-[15px] font-bold text-[#050505]">邮箱域名</span>
                </div>
                <div className="flex items-center gap-2 z-10">
                  <span className="text-[15px] text-[#65676B] font-medium">{displayDomain}</span>
                  <Icon name="chevronRight" className="w-5 h-5 text-[#8A8D91]" />
                </div>
              </button>
            </div>

            {/* Footer */}
            <div className="text-center py-8 space-y-4">
              <a
                href="https://t.me/fang180"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-[15px] font-bold text-[#1877F2] hover:underline transition-all duration-150 hover:scale-105 active:scale-95"
              >
                加入 Telegram 频道
              </a>
              <p className="text-sm text-[#65676B] font-medium">
                支持 {countries.length} 个国家 • {allDomains.length} 个域名
              </p>
            </div>
          </>
        )}
      </main>

      {/* Modals */}
      <Modal isOpen={showCountryModal} onClose={() => setShowCountryModal(false)} title="选择地区">
        <CountryList countries={countries} selectedCode={selectedCountry.code} onSelect={handleCountrySelect} />
      </Modal>

      <Modal isOpen={showDomainModal} onClose={() => setShowDomainModal(false)} title="选择域名">
        <DomainList allDomains={allDomains} selectedDomain={selectedDomain} onSelect={handleDomainSelect} />
      </Modal>
    </div>
  );
}
