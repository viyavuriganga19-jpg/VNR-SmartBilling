import { Home, Building2 } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { PRELOADED_HOSTELS } from "@/lib/hostels";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

export function AppSidebar() {
  const { open } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;

  const isActive = (path: string) => currentPath === path;

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  onClick={() => navigate('/')}
                  isActive={currentPath === '/'}
                  tooltip="Dashboard"
                >
                  <Home className="h-4 w-4" />
                  <span>Dashboard</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Hostels</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {PRELOADED_HOSTELS.map((hostel) => (
                <SidebarMenuItem key={hostel.id}>
                  <SidebarMenuButton
                    onClick={() => navigate(`/hostel/${hostel.id}/calendar`)}
                    isActive={currentPath.includes(`/hostel/${hostel.id}`)}
                    tooltip={hostel.name}
                  >
                    <Building2 className="h-4 w-4" />
                    <span>{hostel.name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
