import { useRef, useState } from 'react';

export function useDashboardLayout() {
    const [desktopExpanded, setDesktopExpanded] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [panel, setPanel] = useState<'settings' | 'sign-in' | 'help'>('settings');
    const [panelOpen, setPanelOpen] = useState(false);
    const sidebarTrigger = useRef<HTMLButtonElement>(null);
    const panelTrigger = useRef<HTMLButtonElement | null>(null);

    const toggleDesktop = () => setDesktopExpanded((expanded) => !expanded);
    const openSidebar = () => setSidebarOpen(true);
    const closeSidebar = () => setSidebarOpen(false);
    const openPanel = (next: typeof panel, trigger: HTMLButtonElement) => {
        panelTrigger.current = trigger;
        setSidebarOpen(false);
        setPanel(next);
        setPanelOpen(true);
    };
    const openSettings = (trigger: HTMLButtonElement) => openPanel('settings', trigger);
    const openAccount = (trigger: HTMLButtonElement) => openPanel('sign-in', trigger);
    const openHelp = (trigger: HTMLButtonElement) => openPanel('help', trigger);
    const finalFocus = () =>
        panelTrigger.current?.checkVisibility() ? panelTrigger.current : sidebarTrigger.current;

    return {
        panel,
        openHelp,
        panelOpen,
        finalFocus,
        sidebarOpen,
        openSidebar,
        openAccount,
        closeSidebar,
        openSettings,
        setPanelOpen,
        toggleDesktop,
        sidebarTrigger,
        setSidebarOpen,
        desktopExpanded,
    };
}
