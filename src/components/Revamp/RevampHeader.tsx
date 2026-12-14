import { Fragment, useState, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { m as motion, AnimatePresence } from "framer-motion";

// Real anchor (<a href>) that still navigates client-side via react-router — so
// Googlebot can crawl the primary navigation as links (crucial for internal link
// equity and sitelinks), while users keep the SPA experience + hover animation.
const MotionLink = motion.create(Link);
import { buttonHoverScale, buttonTapScale, buttonTransition } from "@/components/common/PageTransition";
import { useAuthStore } from "@/store/AuthStore";
import { useSearchStore } from "@/store/SearchStore";
import { SearchResults } from "@/components/layout/SearchResults";
import { useSearchKeyboard } from "@/components/layout/searchKeyboard";
import toast from "react-hot-toast";
import { ChevronDown } from "lucide-react";
import { StudyAbroadPanel, StudyAbroadSheet } from "@/components/Revamp/StudyAbroadNav";

const ABROAD_PATH = '/study-abroad';

interface NavTab {
    id: number;
    name: string;
    iconPath: string;
    path: string;
    /** Exam tabs open the home page's "Free tools" section on that exam. */
    exam?: 'mba' | 'neet' | 'jee';
    /** Shorter label for the phone tab row, so all tabs fit a 360 px screen. */
    short?: string;
}

// Line icons for the exam tabs (no image asset needed): briefcase, heartbeat, atom.
function ExamTabIcon({ exam, className }: { exam: 'mba' | 'neet' | 'jee'; className: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#2F43F2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
            {exam === 'mba' && (<><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" /></>)}
            {exam === 'neet' && (<><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" /><path d="M3.5 12h4l2-3 3 6 2-3h6" /></>)}
            {exam === 'jee' && (<><circle cx="12" cy="12" r="1.6" /><ellipse cx="12" cy="12" rx="10" ry="4" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" /></>)}
        </svg>
    );
}

const tabs: NavTab[] = [
    { id: 1, name: 'Admission', iconPath: '/Admissions.webp', path: '/' },
    { id: 7, name: 'MBA', iconPath: '', path: '/?exam=mba#exam-tools', exam: 'mba' },
    { id: 8, name: 'NEET', iconPath: '', path: '/?exam=neet#exam-tools', exam: 'neet' },
    { id: 9, name: 'JEE', iconPath: '', path: '/?exam=jee#exam-tools', exam: 'jee' },
    { id: 2, name: 'Colleges', iconPath: '/Courses.svg', path: '/colleges' },
    { id: 4, name: 'ProBuddies', iconPath: '/ProBuddy.webp', path: '/pro-buddies' },
    { id: 6, name: 'Study Abroad', short: 'Abroad', iconPath: '/study-abroad.webp', path: '/study-abroad' },
    //{ id: 5, name: 'About us', iconPath: '/Admissions.webp', path: '/revamp-about' }
];

export default function RevampHeader() {
    const navigate = useNavigate();
    const location = useLocation();
    const { toggleLogin, isAuthenticated, logout, role, user } = useAuthStore();
    const isProBuddy = role === 'proBuddy';
    const isCounselor = role === 'counselor';
    const isRestrictedRole = isProBuddy || isCounselor;
    const visibleTabs = useMemo<NavTab[]>(() => {
        if (isCounselor) {
            return [
                { id: 5, name: 'Dashboard', iconPath: '/ProBuddy.webp', path: '/counsellor-dashboard' },
            ];
        }

        if (isProBuddy) {
            return [
                { id: 4, name: 'Dashboard', iconPath: '/ProBuddy.webp', path: '/pro-buddies/dashboard' },
            ];
        }

        return tabs;
    }, [isCounselor, isProBuddy]);
    const [activeTab, setActiveTab] = useState(1);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    // Study Abroad menu: a panel under the tab on desktop, a bottom sheet on phones.
    const [isAbroadMenuOpen, setIsAbroadMenuOpen] = useState(false);
    const [isAbroadSheetOpen, setIsAbroadSheetOpen] = useState(false);
    const abroadToggleRef = useRef<HTMLButtonElement>(null);
    // A mouse opens the panel on hover; a click on the chevron right after that should not close it again.
    const abroadOpenedByHover = useRef(false);
    const [isDesktopSearchOpen, setIsDesktopSearchOpen] = useState(false);
    const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const desktopSearchRef = useRef<HTMLDivElement>(null);
    const mobileSearchRef = useRef<HTMLDivElement>(null);
    const [dropdownPos, setDropdownPos] = useState({ top: 0, right: 0 });
    const { query, setQuery, performSearch, clearResults, setSearchOpen } = useSearchStore();

    const preloadRoute = (path: string) => {
        if (path === '/colleges') {
            void import('@/pages/Revamp/CollegesPage');
            return;
        }

        if (path === '/pro-buddies') {
            void import('@/pages/Revamp/ProBuddies');
        }

        if (path === '/study-abroad') {
            void import('@/pages/StudyAbroad');
        }
    };

    useEffect(() => {
        // Prerender already visits every public route. Background-preloading all
        // navigation chunks while react-snap tears pages down can make its local
        // asset server drop in-flight modules and fail an otherwise valid build.
        if (navigator.userAgent === 'ReactSnap') return;

        // Warm the next pages only once this one has loaded and the browser is
        // idle. Doing it straight away made a slow phone download three other
        // pages while still building the one the student opened.
        let timeoutId = 0;
        let idleId = 0;
        const warm = () => visibleTabs.forEach((tab) => preloadRoute(tab.path));
        const schedule = () => {
            timeoutId = window.setTimeout(() => {
                if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(warm, { timeout: 5000 });
                else warm();
            }, 3000);
        };
        if (document.readyState === 'complete') schedule();
        else window.addEventListener('load', schedule, { once: true });

        return () => {
            window.removeEventListener('load', schedule);
            window.clearTimeout(timeoutId);
            if (idleId && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
        };
    }, [visibleTabs]);

    useEffect(() => {
        const examParam = location.pathname === "/" ? new URLSearchParams(location.search).get("exam") : null;
        const examTab = examParam ? visibleTabs.find(tab => tab.exam === examParam) : undefined;
        if (examTab) {
            setActiveTab(examTab.id);
            return;
        }
        const currentTab = visibleTabs.find(tab => {
            if (tab.exam) return false;
            // Home: "/" and its old alias /admissions (still a route) both count.
            if (tab.path === "/") {
                return location.pathname === "/" || location.pathname === "/admissions";
            }

            return location.pathname === tab.path || location.pathname.startsWith(`${tab.path}/`);
        });

        if (currentTab) {
            setActiveTab(currentTab.id);
        }
    }, [location.pathname, location.search, visibleTabs]);

    // Phones: the tab row scrolls sideways, so bring the active tab into view
    // (e.g. JEE after following a JEE link). Horizontal only.
    useEffect(() => {
        const row = document.querySelector<HTMLElement>('[data-mobile-tab-active="true"]')?.parentElement;
        const el = row?.querySelector<HTMLElement>('[data-mobile-tab-active="true"]');
        if (!row || !el) return;
        const left = el.offsetLeft - row.offsetLeft;
        if (left < row.scrollLeft || left + el.offsetWidth > row.scrollLeft + row.clientWidth) {
            row.scrollTo({ left: Math.max(0, left - 16), behavior: 'auto' });
        }
    }, [activeTab]);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 40) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
        };

        handleResize();
        window.addEventListener("scroll", handleScroll);
        window.addEventListener("resize", handleResize);
        
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };

        if (isDropdownOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isDropdownOpen]);

    // Close dropdown on route change
    useEffect(() => {
        setIsDropdownOpen(false);
        setIsAbroadMenuOpen(false);
        setIsAbroadSheetOpen(false);
        setIsDesktopSearchOpen(false);
        setIsMobileSearchOpen(false);
        setSearchOpen(false);
        clearResults();
    }, [location.pathname, clearResults, setSearchOpen]);

    useEffect(() => {
        const handler = setTimeout(() => {
            if (query.trim()) {
                performSearch(query);
            } else {
                clearResults();
            }
        }, 350);

        return () => clearTimeout(handler);
    }, [query, performSearch, clearResults]);

    useEffect(() => {
        const handleOutsideSearchClick = (event: MouseEvent) => {
            const target = event.target as Node;
            // Either box may be absent (the mobile row is hidden on some pages).
            if (!desktopSearchRef.current?.contains(target) && !mobileSearchRef.current?.contains(target)) {
                setIsDesktopSearchOpen(false);
                setIsMobileSearchOpen(false);
                setSearchOpen(false);
            }
        };

        if (isDesktopSearchOpen || isMobileSearchOpen) {
            document.addEventListener("mousedown", handleOutsideSearchClick);
        }

        return () => {
            document.removeEventListener("mousedown", handleOutsideSearchClick);
        };
    }, [isDesktopSearchOpen, isMobileSearchOpen, setSearchOpen]);

    const handleDesktopSearchFocus = () => {
        setIsDesktopSearchOpen(true);
        setIsMobileSearchOpen(false);
        setSearchOpen(true);
    };

    const handleMobileSearchFocus = () => {
        setIsDesktopSearchOpen(false);
        setIsMobileSearchOpen(true);
        setSearchOpen(true);
    };

    const handleSearchResultClick = () => {
        setIsDesktopSearchOpen(false);
        setIsMobileSearchOpen(false);
        setSearchOpen(false);
    };

    const handleSearchKeyDown = useSearchKeyboard(handleSearchResultClick);

    const showGlobalSearch = !isProBuddy && !isCounselor;

    const handleLogout = () => {
        logout();
        setIsDropdownOpen(false);
        navigate("/");
        toast.success("Logged out successfully!", { duration: 3000 });
    };

    const handleProfileNavigation = () => {
        if (role === "counselor") {
            navigate("/counsellor-dashboard");
        } else if (role === "proBuddy") {
            navigate("/pro-buddies/dashboard");
        } else if (role === "mbaStudent") {
            // MBA students can now browse the public CAT pages; their home is the MBA app.
            navigate("/mba/dashboard");
        } else {
            if (isMobile) {
                navigate("/dashboard-student");
            } else {
                navigate("/profile");
            }
        }
        setIsDropdownOpen(false);
    };

    // Update dropdown position when opened
    useEffect(() => {
        if (isDropdownOpen && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setDropdownPos({
                top: rect.bottom + 8,
                right: window.innerWidth - rect.right,
            });
        }
    }, [isDropdownOpen]);

    // One definition rendered by both portals below (desktop and mobile), so the
    // two menus cannot drift apart.
    const dropdownItem = (
        label: string,
        icon: React.ReactNode,
        onClick: () => void,
    ) => (
        <button
            key={label}
            onClick={onClick}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-poppins text-[#232323] hover:bg-gray-50 cursor-pointer transition-colors"
        >
            {icon}
            {label}
        </button>
    );

    const go = (path: string) => () => { navigate(path); setIsDropdownOpen(false); };

    const iconHome = (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="#232323" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M9 22V12H15V22" stroke="#232323" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    );
    const iconBell = (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" stroke="#232323" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" stroke="#232323" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    );
    const iconPlay = (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="2" y="3" width="20" height="14" rx="2" stroke="#232323" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M10 9L14 11.5L10 14V9Z" fill="#232323"/>
            <path d="M8 21H16" stroke="#232323" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 17V21" stroke="#232323" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    );
    const iconBook = (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4 19.5C4 18.837 4.26339 18.2011 4.73223 17.7322C5.20107 17.2634 5.83696 17 6.5 17H20" stroke="#232323" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M6.5 2H20V22H6.5C5.83696 22 5.20107 21.7366 4.73223 21.2678C4.26339 20.7989 4 20.163 4 19.5V4.5C4 3.83696 4.26339 3.20107 4.73223 2.73223C5.20107 2.26339 5.83696 2 6.5 2Z" stroke="#232323" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    );

    const dropdownContent = (
        <>
            {user && (
                <div className="px-4 py-3 border-b border-gray-100">
                    <p className="font-poppins font-semibold text-[14px] text-[#232323] truncate">
                        {user.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'User'}
                    </p>
                </div>
            )}

            <>
                    <button
                        onClick={handleProfileNavigation}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-poppins text-[#232323] hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                        {iconHome}
                        Profile
                    </button>
                    {dropdownItem('Notifications', iconBell, go('/notifications'))}
                    {dropdownItem('Live Sessions', iconPlay, go('/live-sessions'))}
                    {dropdownItem(
                        'My Courses',
                        iconBook,
                        go(isMobile ? '/dashboard-student?activeTab=My Courses' : '/profile?activeTab=My Courses'),
                    )}
            </>

            <div className="border-t border-gray-100 mt-1 pt-1">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-poppins text-[#EE1C1F] hover:bg-red-50 cursor-pointer transition-colors"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="#EE1C1F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M16 17L21 12L16 7" stroke="#EE1C1F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M21 12H9" stroke="#EE1C1F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Logout
                </button>
            </div>
        </>
    );

    const mobileTabsClassName = isRestrictedRole
        ? "flex w-full justify-center items-center gap-6"
        // Seven tabs no longer fit a 360–390px row, so it scrolls sideways
        // (scrollbar hidden) instead of squeezing the labels.
        : "flex w-full items-center justify-between gap-[10px] overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

    const mobileHeaderHeight = isRestrictedRole ? 52 : 116;
    const desktopHeaderHeight = isRestrictedRole ? 96 : 184;
    // Literal class names so Tailwind generates them: phone / md+ heights, un-scrolled and scrolled.
    const headerHeightClass = isRestrictedRole
        ? (isScrolled ? "h-[32px] md:h-[56px]" : "h-[52px] md:h-[96px]")
        : (isScrolled ? "h-[56px] md:h-[100px]" : "h-[116px] md:h-[184px]");
    const desktopTopRowHeight = isRestrictedRole ? 32 : 60;
    const desktopTopRowMargin = isRestrictedRole
        ? (isScrolled ? "2px" : "4px")
        : (isScrolled ? "20px" : "24px");
    const showMobileUtilityRow = showGlobalSearch || !isRestrictedRole;

    return (
        <>
            {/* Invisible placeholder matching the un-scrolled header height to prevent page layout shift jitter */}
            <div 
                className="w-full hidden md:block" 
                style={{ height: desktopHeaderHeight }}
            />
            <div 
                className="w-full md:hidden" 
                style={{ height: mobileHeaderHeight }}
            />
            
            {/* Height comes from CSS breakpoints, not from JS: the prerendered
                HTML and a phone's first paint then already have the phone
                height (a JS isMobile flag starts false, so phones used to paint
                the 184px desktop header over the top of the page first). */}
            <header
                className={`fixed top-0 left-0 right-0 z-50 bg-[#C6DDF0]/40 flex flex-col items-center border-b border-gray-100 backdrop-blur-md transition-[height] duration-300 ease-in-out ${headerHeightClass}`}
                style={{ overflow: "visible" }}
            >
            {isAuthenticated && isRestrictedRole && (
                <button
                    onClick={handleLogout}
                    className={`absolute right-3 md:right-6 z-20 rounded-full border border-[#EE1C1F]/15 bg-white/80 px-3 py-1 font-poppins font-medium text-[#EE1C1F] shadow-sm backdrop-blur-sm cursor-pointer ${
                        isMobile ? "top-2 text-[11px]" : "top-5 text-[12px]"
                    }`}
                >
                    Logout
                </button>
            )}
            

            <motion.div 
                initial={false}
                animate={{ marginTop: desktopTopRowMargin }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="hidden md:flex relative w-full px-[60px] justify-between items-center z-10 has-[[data-abroad-panel=open]]:z-30"
                style={{ height: desktopTopRowHeight }}
            >
                <Link
                    to="/"
                    aria-label="ProCounsel home"
                    className="flex items-center gap-2 cursor-pointer w-[170px] h-[43px]"
                >
                    <img src="/logo.svg" alt="procounsel_logo" className="h-[43px] w-[43px] object-contain" />
                    <span className="text-[#232323] font-semibold text-[1.25rem]">ProCounsel</span>
                </Link>

                <AnimatePresence>
                    {!isScrolled && (
                        <motion.div 
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.2 }}
                            className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 xl:gap-4 2xl:gap-3 h-full"
                        >
                            {visibleTabs.map((tab) => {
                                const link = (
                                <MotionLink
                                    to={tab.path}
                                    onClick={() => setActiveTab(tab.id)}
                                    onMouseEnter={() => preloadRoute(tab.path)}
                                    onFocus={() => preloadRoute(tab.path)}
                                    whileHover={{ y: -1 }}
                                    whileTap={{ scale: 0.98 }}
                                    transition={buttonTransition}
                                    className={`${tab.exam ? 'hidden xl:flex' : 'flex'} flex-row items-center justify-center gap-1 h-full py-1 cursor-pointer transition-all ${
                                        activeTab === tab.id ? 'border-b border-[#000000]' : 'border-b border-transparent'
                                    }`}
                                >
                                    {tab.exam ? (
                                        // Icons only on very wide screens; at 1280–1535px seven tabs need the room.
                                        <ExamTabIcon exam={tab.exam} className="hidden 2xl:block w-7 h-7 mx-1" />
                                    ) : tab.iconPath && (
                                        <img
                                            src={tab.iconPath}
                                            alt={tab.name}
                                            className="w-9 h-9 object-contain"
                                        />
                                    )}
                                    <span className="font-poppins font-medium text-[15px] text-[#232323] whitespace-nowrap">
                                        {tab.name}
                                    </span>
                                </MotionLink>
                                );
                                if (tab.path !== ABROAD_PATH) return <Fragment key={tab.id}>{link}</Fragment>;
                                return (
                                    <div
                                        key={tab.id}
                                        className="relative flex h-full items-center"
                                        onMouseEnter={() => {
                                            abroadOpenedByHover.current = true;
                                            setIsAbroadMenuOpen(true);
                                        }}
                                        onMouseLeave={() => {
                                            abroadOpenedByHover.current = false;
                                            setIsAbroadMenuOpen(false);
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Escape' && isAbroadMenuOpen) {
                                                setIsAbroadMenuOpen(false);
                                                abroadToggleRef.current?.focus();
                                            }
                                        }}
                                        onBlur={(e) => {
                                            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsAbroadMenuOpen(false);
                                        }}
                                    >
                                        {link}
                                        <button
                                            ref={abroadToggleRef}
                                            type="button"
                                            aria-label="Study abroad menu"
                                            aria-expanded={isAbroadMenuOpen}
                                            aria-controls="study-abroad-menu"
                                            onClick={() => {
                                                if (abroadOpenedByHover.current) {
                                                    abroadOpenedByHover.current = false;
                                                    setIsAbroadMenuOpen(true);
                                                    return;
                                                }
                                                setIsAbroadMenuOpen((o) => !o);
                                            }}
                                            className="ml-0.5 flex h-8 w-6 cursor-pointer items-center justify-center rounded-md text-[#232323]/60 transition-colors hover:text-[#232323] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#182452]/40"
                                        >
                                            <ChevronDown className={`h-4 w-4 transition-transform duration-150 ${isAbroadMenuOpen ? 'rotate-180' : ''}`} aria-hidden />
                                        </button>
                                        <StudyAbroadPanel id="study-abroad-menu" open={isAbroadMenuOpen} onNavigate={() => setIsAbroadMenuOpen(false)} />
                                    </div>
                                );
                            })}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Desktop: Auth-aware right section */}
                {isAuthenticated && !isRestrictedRole ? (
                    <div className="relative" ref={dropdownRef}>
                        <motion.button
                            ref={buttonRef}
                            whileHover={{ scale: buttonHoverScale }}
                            whileTap={{ scale: buttonTapScale }}
                            transition={buttonTransition}
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            aria-label="Account menu"
                            aria-expanded={isDropdownOpen}
                            className="w-[34px] h-[34px] bg-[#2F43F2] border border-[#2F43F2] rounded-[8px] flex items-center justify-center cursor-pointer"
                        >
                            {/* User SVG icon */}
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M20.5899 22C20.5899 18.13 16.7399 15 11.9999 15C7.25991 15 3.40991 18.13 3.40991 22" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        </motion.button>

                        {!isMobile && isDropdownOpen && createPortal(
                            <div
                                ref={dropdownRef}
                                className="fixed w-52 bg-white rounded-[12px] py-2 border border-gray-100 z-[9999]"
                                style={{
                                    top: dropdownPos.top,
                                    right: dropdownPos.right,
                                    boxShadow: '0px 4px 16px 0px rgba(19, 9, 125, 0.12), 0px 0px 4px 0px rgba(19, 9, 125, 0.08)',
                                }}
                            >
                                {dropdownContent}
                            </div>,
                            document.body
                        )}
                    </div>
                ) : isAuthenticated ? (
                    <div className="w-[34px] h-[34px]" />
                ) : (
                    <motion.button
                        whileHover={{ scale: buttonHoverScale }}
                        whileTap={{ scale: buttonTapScale }}
                        transition={buttonTransition}
                        onClick={() => toggleLogin()}
                        className="w-[123px] h-[34px] bg-[#2F43F2] border border-[#2F43F2] rounded-[8px] flex items-center justify-center gap-[10px] px-[16px] py-[8px] cursor-pointer"
                    >
                        <span className="font-poppins font-medium text-[12px] leading-[100%] text-white text-nowrap">
                            Login / Sign Up
                        </span>
                    </motion.button>
                )}
            </motion.div>

            {showGlobalSearch && (
            <motion.div 
                initial={false}
                animate={{ 
                    top: isScrolled ? 24 : 108,
                    left: "50%",
                    x: "-50%" 
                }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="hidden md:flex absolute w-[456px] h-[52px] bg-[#FFFFFF] rounded-[12px] items-center pl-[12px] pr-[12px] shadow-sm border border-gray-50 z-20"
                ref={desktopSearchRef}
            >
                <input 
                    type="text" 
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        if (!isDesktopSearchOpen) handleDesktopSearchFocus();
                    }}
                    onFocus={handleDesktopSearchFocus}
                    onClick={handleDesktopSearchFocus}
                    onKeyDown={handleSearchKeyDown}
                    enterKeyHint="search"
                    aria-label="Search colleges, exams, courses and counsellors"
                    aria-autocomplete="list"
                    aria-expanded={isDesktopSearchOpen}
                    role="combobox"
                    placeholder="Search colleges, exams, courses…"
                    className="w-full h-full bg-transparent outline-none font-poppins font-medium text-[16px] leading-[100%] text-[#232323] placeholder:text-[#6B7280]"
                />
                <svg 
                    width="24" 
                    height="24" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    xmlns="http://www.w3.org/2000/svg"
                    className="text-[#6B7280] flex-shrink-0 ml-2"
                >
                    <path d="M21 21L15.0001 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>

                {isDesktopSearchOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 overflow-hidden">
                        <SearchResults onResultClick={handleSearchResultClick} />
                    </div>
                )}
            </motion.div>
            )}


            
            <div className="flex md:hidden w-full flex-col px-[12px] pt-[8px]">
                
                <AnimatePresence>
                    {!isScrolled && (
                        <motion.div
                            initial={{ opacity: 0, height: 0, y: -10, marginBottom: 0 }}
                            animate={{ opacity: 1, height: '40px', y: 0, marginBottom: '12px' }}
                            exit={{ opacity: 0, height: 0, y: -10, marginBottom: 0 }}
                            transition={{ duration: 0.2 }}
                            className={mobileTabsClassName}
                        >
                            {visibleTabs.map((tab) => (
                                <MotionLink
                                    key={tab.id}
                                    to={tab.path}
                                    onClick={(e) => {
                                        // Phones: Study Abroad opens its menu (counselling, predictor, universities).
                                        if (tab.path === ABROAD_PATH) {
                                            e.preventDefault();
                                            setIsAbroadSheetOpen(true);
                                            return;
                                        }
                                        setActiveTab(tab.id);
                                    }}
                                    onMouseEnter={() => preloadRoute(tab.path)}
                                    onFocus={() => preloadRoute(tab.path)}
                                    whileHover={{ y: -1 }}
                                    whileTap={{ scale: 0.98 }}
                                    transition={buttonTransition}
                                    data-mobile-tab-active={activeTab === tab.id ? "true" : undefined}
                                    aria-haspopup={tab.path === ABROAD_PATH ? "dialog" : undefined}
                                    className={`flex shrink-0 flex-col items-center justify-end gap-[3px] h-[40px] pb-[3px] cursor-pointer transition-all ${
                                        activeTab === tab.id ? 'border-b-[1.5px] border-[#000000]' : 'border-b-[1.5px] border-transparent'
                                    }`}
                                >
                                    {tab.exam ? (
                                        <ExamTabIcon exam={tab.exam} className="w-[20px] h-[20px] max-[360px]:w-[17px] max-[360px]:h-[17px] shrink-0" />
                                    ) : tab.iconPath && (
                                        <img
                                            src={tab.iconPath}
                                            alt=""
                                            aria-hidden="true"
                                            className="w-[20px] h-[20px] max-[360px]:w-[17px] max-[360px]:h-[17px] object-contain shrink-0"
                                        />
                                    )}
                                    <span className="font-poppins font-medium text-[10.5px] max-[360px]:text-[9.5px] sm:text-[11.5px] leading-[100%] text-[#232323] whitespace-nowrap">
                                        {tab.short ?? tab.name}
                                    </span>
                                </MotionLink>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>

                {showMobileUtilityRow && (
                // The results panel is positioned against this whole row, so it is
                // as wide as the screen allows rather than only the input.
                <div className="relative flex w-full items-center gap-3">
                    {showGlobalSearch && (
                    <div className="flex-1" ref={mobileSearchRef}>
                        <div className="h-[40px] bg-[#FFFFFF] rounded-[12px] border border-gray-50 flex items-center px-[12px] shadow-sm">
                            <img 
                                src="/logo.svg" 
                                alt="procounsel_logo" 
                                className="w-[12.5px] h-[15px] object-contain mr-[8px] shrink-0" 
                            />

                            <input 
                                type="text"
                                value={query}
                                onChange={(e) => {
                                    setQuery(e.target.value);
                                    if (!isMobileSearchOpen) handleMobileSearchFocus();
                                }}
                                onFocus={handleMobileSearchFocus}
                                onClick={handleMobileSearchFocus}
                                onKeyDown={handleSearchKeyDown}
                                enterKeyHint="search"
                                aria-label="Search colleges, exams, courses and counsellors"
                                aria-autocomplete="list"
                                aria-expanded={isMobileSearchOpen}
                                role="combobox"
                                placeholder="Search colleges, exams, courses…"
                                className="w-full h-full bg-transparent outline-none font-poppins font-medium text-[12px] leading-[100%] text-[#232323] placeholder:text-[#232323]"
                            />
                            <svg 
                                width="20" 
                                height="20" 
                                viewBox="0 0 24 24" 
                                fill="none" 
                                xmlns="http://www.w3.org/2000/svg"
                                className="text-[#6B7280] flex-shrink-0 ml-2"
                            >
                                <path d="M21 21L15.0001 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                        </div>

                        {isMobileSearchOpen && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 overflow-hidden">
                                <SearchResults onResultClick={handleSearchResultClick} />
                            </div>
                        )}
                    </div>
                    )}

                    {/* Mobile: Auth-aware right section */}
                    {isAuthenticated && !isRestrictedRole ? (
                        <div className="relative shrink-0">
                            <motion.button
                                ref={isMobile ? buttonRef : undefined}
                                whileHover={{ scale: buttonHoverScale }}
                                whileTap={{ scale: buttonTapScale }}
                                transition={buttonTransition}
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                aria-label="Account menu"
                                aria-expanded={isDropdownOpen}
                                className="h-[30px] w-[30px] bg-[#2F43F2] border border-[#2F43F2] rounded-[8px] flex items-center justify-center cursor-pointer"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <path d="M20.5899 22C20.5899 18.13 16.7399 15 11.9999 15C7.25991 15 3.40991 18.13 3.40991 22" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </motion.button>

                            {isMobile && isDropdownOpen && createPortal(
                                <div
                                    ref={dropdownRef}
                                    className="fixed w-52 bg-white rounded-[12px] py-2 border border-gray-100 z-[9999]"
                                    style={{
                                        top: dropdownPos.top,
                                        right: 12,
                                        boxShadow: '0px 4px 16px 0px rgba(19, 9, 125, 0.12), 0px 0px 4px 0px rgba(19, 9, 125, 0.08)',
                                    }}
                                >
                                {dropdownContent}
                                </div>,
                                document.body
                            )}
                        </div>
                    ) : isAuthenticated ? null : (
                        <motion.button
                            whileHover={{ scale: buttonHoverScale }}
                            whileTap={{ scale: buttonTapScale }}
                            transition={buttonTransition}
                            onClick={() => toggleLogin()}
                            className="h-[30px] bg-[#2F43F2] border border-[#2F43F2] rounded-[8px] flex items-center justify-center px-[16px] cursor-pointer shrink-0"
                        >
                            <span className="font-poppins font-medium text-[12px] leading-[100%] text-white text-nowrap">
                                Login / Sign Up
                            </span>
                        </motion.button>
                    )}
                </div>
                )}

            </div>

        </header>
        <StudyAbroadSheet open={isAbroadSheetOpen} onClose={() => setIsAbroadSheetOpen(false)} />
        </>
    );
}
