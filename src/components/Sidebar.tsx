import { ChevronsLeft, ChevronsRight, DeviceTv, Gauge, Moon, Notebook, Settings, Sun, Terminal, Wallet } from '@appica/icons-react'
import { Button } from '@appica/ui-react/button'
import { Navigation, NavigationItem, NavigationLink, NavigationList } from '@appica/ui-react/navigation'
import { ScrollArea } from '@appica/ui-react/scroll-area'
import { Separator } from '@appica/ui-react/separator'
import { useMemo } from 'react'
import { groupServices } from '../lib/groupServices'
import { useIsMobile } from '../lib/useIsMobile'
import { useSidebarCollapsed } from '../lib/useSidebarCollapsed'
import { useTheme } from '../lib/useTheme'
import type { Service, ServiceGroup } from '../types'
import { ServiceIcon } from './ServiceIcon'

interface SidebarProps {
  services: Service[]
  groups: ServiceGroup[]
  activeId: string
  onSelect: (id: string) => void
  isHomeActive: boolean
  onSelectHome: () => void
  isBudgetActive: boolean
  onSelectBudget: () => void
  isTautulliActive: boolean
  onSelectTautulli: () => void
  isNotesActive: boolean
  onSelectNotes: () => void
  isScriptsActive: boolean
  onSelectScripts: () => void
  isSettingsActive: boolean
  onSelectSettings: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({
  services,
  groups,
  activeId,
  onSelect,
  isHomeActive,
  onSelectHome,
  isBudgetActive,
  onSelectBudget,
  isTautulliActive,
  onSelectTautulli,
  isNotesActive,
  onSelectNotes,
  isScriptsActive,
  onSelectScripts,
  isSettingsActive,
  onSelectSettings,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { theme, toggleTheme } = useTheme()
  const { collapsed, toggleCollapsed } = useSidebarCollapsed()
  const isMobile = useIsMobile()
  // On mobile the sidebar is a full-width drawer — the desktop "collapsed" preference doesn't apply there.
  const collapsedUi = collapsed && !isMobile

  const sections = useMemo(() => groupServices(services, groups), [services, groups])

  const navigate = (action: () => void) => {
    action()
    onCloseMobile()
  }

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={onCloseMobile} aria-hidden="true" />
      )}

      <aside
        className={`bg-background-subtle border-border fixed inset-y-0 left-0 z-40 flex h-full w-64 shrink-0 flex-col border-r transition-transform duration-200 md:relative md:z-auto md:translate-x-0 md:transition-[width] ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsedUi ? 'md:w-16' : 'md:w-64'}`}
      >
        <div
          className={`border-border flex h-14 shrink-0 items-center border-b px-4 ${collapsedUi ? 'justify-center md:px-2' : 'justify-between gap-2'}`}
        >
          {!collapsedUi && (
            <span className="text-foreground-strong truncate text-sm font-semibold tracking-wide">
              Panel de control
            </span>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun /> : <Moon />}
          </Button>
        </div>

        <ScrollArea className="min-h-0 flex-1">
          <nav className="flex flex-col gap-3 p-3">
            <Navigation
              aria-label="Principal"
              orientation="vertical"
              variant="pill"
              activeLink={
                isHomeActive
                  ? 'home'
                  : isBudgetActive
                    ? 'budget'
                    : isTautulliActive
                      ? 'tautulli'
                      : isNotesActive
                        ? 'notes'
                        : isScriptsActive
                          ? 'scripts'
                          : undefined
              }
            >
              <NavigationList>
                <NavigationItem>
                  <NavigationLink
                    value="home"
                    className={collapsedUi ? 'w-full justify-center' : 'w-full'}
                    aria-label={collapsedUi ? 'Home' : undefined}
                    render={<button type="button" onClick={() => navigate(onSelectHome)} />}
                  >
                    <Gauge data-icon={collapsedUi ? undefined : 'start'} />
                    {!collapsedUi && 'Home'}
                  </NavigationLink>
                </NavigationItem>
                <NavigationItem>
                  <NavigationLink
                    value="budget"
                    className={collapsedUi ? 'w-full justify-center' : 'w-full'}
                    aria-label={collapsedUi ? 'Presupuesto' : undefined}
                    render={<button type="button" onClick={() => navigate(onSelectBudget)} />}
                  >
                    <Wallet data-icon={collapsedUi ? undefined : 'start'} />
                    {!collapsedUi && 'Presupuesto'}
                  </NavigationLink>
                </NavigationItem>
                <NavigationItem>
                  <NavigationLink
                    value="tautulli"
                    className={collapsedUi ? 'w-full justify-center' : 'w-full'}
                    aria-label={collapsedUi ? 'Plex' : undefined}
                    render={<button type="button" onClick={() => navigate(onSelectTautulli)} />}
                  >
                    <DeviceTv data-icon={collapsedUi ? undefined : 'start'} />
                    {!collapsedUi && 'Plex'}
                  </NavigationLink>
                </NavigationItem>
                <NavigationItem>
                  <NavigationLink
                    value="notes"
                    className={collapsedUi ? 'w-full justify-center' : 'w-full'}
                    aria-label={collapsedUi ? 'Notas' : undefined}
                    render={<button type="button" onClick={() => navigate(onSelectNotes)} />}
                  >
                    <Notebook data-icon={collapsedUi ? undefined : 'start'} />
                    {!collapsedUi && 'Notas'}
                  </NavigationLink>
                </NavigationItem>
                <NavigationItem>
                  <NavigationLink
                    value="scripts"
                    className={collapsedUi ? 'w-full justify-center' : 'w-full'}
                    aria-label={collapsedUi ? 'Scripts' : undefined}
                    render={<button type="button" onClick={() => navigate(onSelectScripts)} />}
                  >
                    <Terminal data-icon={collapsedUi ? undefined : 'start'} />
                    {!collapsedUi && 'Scripts'}
                  </NavigationLink>
                </NavigationItem>
              </NavigationList>
            </Navigation>

            <Separator />

            {services.length === 0 && !collapsedUi && (
              <p className="text-foreground-muted px-2 py-4 text-sm">Todavía no has añadido ningún servicio.</p>
            )}

            {sections.map((section, index) => (
              <div key={section.id ?? 'ungrouped'} className={index > 0 ? 'mt-2 flex flex-col gap-3' : 'flex flex-col gap-3'}>
                {section.name && !collapsedUi && (
                  <p className="text-foreground-subtle px-2 text-[11px] font-semibold tracking-wide uppercase">
                    {section.name}
                  </p>
                )}
                {section.name && collapsedUi && <Separator />}
                <Navigation aria-label={section.name ?? 'Servicios'} orientation="vertical" variant="pill" activeLink={activeId}>
                  <NavigationList>
                    {section.services.map((service) => (
                      <NavigationItem key={service.id}>
                        <NavigationLink
                          value={service.id}
                          className={collapsedUi ? 'w-full justify-center' : 'w-full'}
                          aria-label={collapsedUi ? service.name : undefined}
                          render={<button type="button" onClick={() => navigate(() => onSelect(service.id))} />}
                        >
                          <ServiceIcon
                            service={service}
                            className="size-4.5 shrink-0 rounded-[3px]"
                            dataIcon={collapsedUi ? undefined : 'start'}
                          />
                          {!collapsedUi && <span className="truncate">{service.name}</span>}
                        </NavigationLink>
                      </NavigationItem>
                    ))}
                  </NavigationList>
                </Navigation>
              </div>
            ))}
          </nav>
        </ScrollArea>

        <div className="border-border shrink-0 border-t p-3">
          <div className={collapsedUi ? 'flex flex-col items-center gap-1' : 'flex items-center gap-1'}>
            <Navigation
              aria-label="Ajustes"
              orientation="vertical"
              variant="pill"
              activeLink={isSettingsActive ? 'settings' : undefined}
              className={collapsedUi ? undefined : 'min-w-0 flex-1'}
            >
              <NavigationList>
                <NavigationItem>
                  <NavigationLink
                    value="settings"
                    className={collapsedUi ? 'w-full justify-center' : 'w-full'}
                    aria-label={collapsedUi ? 'Ajustes' : undefined}
                    render={<button type="button" onClick={() => navigate(onSelectSettings)} />}
                  >
                    <Settings data-icon={collapsedUi ? undefined : 'start'} />
                    {!collapsedUi && 'Ajustes'}
                  </NavigationLink>
                </NavigationItem>
              </NavigationList>
            </Navigation>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
              onClick={toggleCollapsed}
              className="hidden md:inline-flex"
            >
              {collapsed ? <ChevronsRight /> : <ChevronsLeft />}
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}
