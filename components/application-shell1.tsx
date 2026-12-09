"use client";

import {
  CalendarCheck2,
  CalendarClock,
  ChevronRight,
  LayoutDashboard,
  UsersRound,
} from "lucide-react";
import Image from "next/image";
import { MotionConfig, motion } from "motion/react";
import * as React from "react";
import { cn } from "cn";
import { logout } from "@/app/actions/auth";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";

type NavItem = {
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  href: string;
  isActive?: boolean;
  children?: NavItem[];
};

type NavGroup = {
  title: string;
  items: NavItem[];
  defaultOpen?: boolean;
};

type UserData = {
  name: string;
  email: string;
};

type SidebarData = {
  logo: {
    title: string;
    description: string;
    src: string;
    alt: string;
  };
  navGroups: NavGroup[];
};

const sidebarData: SidebarData = {
  logo: {
    title: "GFAM",
    description: "Espace clinique",
    src: "/gfam-icone.png",
    alt: "Logo GFAM",
  },
  navGroups: [
    {
      title: "Vue d’ensemble",
      defaultOpen: true,
      items: [
        {
          label: "Tableau de bord",
          icon: LayoutDashboard,
          href: "/dashboard/clinique",
          isActive: true,
        },
        {
          label: "Gérer les réservations",
          icon: CalendarCheck2,
          href: "/dashboard/clinique/reservations",
        },
        {
          label: "Disponibilités hebdomadaires",
          icon: CalendarClock,
          href: "/dashboard/clinique/disponibilites",
        },
        {
          label: "Gérer les patients",
          icon: UsersRound,
          href: "/dashboard/clinique/patients",
        },
      ],
    },
  ],
};

const spring = { type: "spring", bounce: 0.18, duration: 0.45 } as const;

// Shared motion classes for menu buttons: press feedback and the active pill
// rendered by ActivePill instead of the static background.
const buttonMotion =
  "relative isolate overflow-visible transition-[width,height,padding,background-color,color,transform] duration-200 ease-out group-data-[collapsible=icon]:overflow-hidden active:scale-[0.98] data-active:bg-transparent data-active:hover:bg-sidebar-accent/60 motion-reduce:transition-none motion-reduce:active:scale-100";

const ActivePill = () => (
  <motion.span
    layoutId="sidebar-active-pill"
    transition={spring}
    className="absolute inset-0 -z-10 rounded-md bg-sidebar-accent shadow-xs ring-1 ring-sidebar-border/60"
  />
);

const SidebarLogo = ({ logo }: { logo: SidebarData["logo"] }) => {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg">
          <div className="relative size-8 shrink-0 overflow-hidden rounded-sm">
            <Image
              src={logo.src}
              alt={logo.alt}
              fill
              sizes="32px"
              className="object-contain"
            />
          </div>
          <div className="flex flex-col gap-0.5 leading-none">
            <span className="font-medium">{logo.title}</span>
            <span className="text-xs text-muted-foreground">
              {logo.description}
            </span>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

const NavMenuItem = ({
  item,
  active,
}: {
  item: NavItem;
  active: boolean;
}) => {
  const Icon = item.icon;
  const hasChildren = item.children && item.children.length > 0;

  if (!hasChildren) {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton isActive={active} className={buttonMotion} render={<a href={item.href} />}>
          {active && <ActivePill />}
          <Icon className="size-4" />
          <span>{item.label}</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  return (
    <Collapsible defaultOpen className="group/collapsible" render={<SidebarMenuItem />}><CollapsibleTrigger render={<SidebarMenuButton className={buttonMotion} />}><Icon className="size-4" /><span>{item.label}</span><ChevronRight className="ml-auto size-4 text-muted-foreground transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-data-[state=open]/collapsible:rotate-90 motion-reduce:transition-none" /></CollapsibleTrigger><CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down motion-reduce:animate-none">
                <SidebarMenuSub>
                  {item.children!.map((child, index) => {
                    const isActive =
                      active && item.children?.some((entry) => entry.href === child.href);
                    return (
                      <SidebarMenuSubItem
                        key={child.label}
                        className="animate-in duration-300 fade-in-0 fill-mode-both slide-in-from-left-2 motion-reduce:animate-none"
                        style={{ animationDelay: `${index * 40}ms` }}
                      >
                        <SidebarMenuSubButton isActive={isActive} className={buttonMotion} render={<a href={child.href} />}>
                          {isActive && <ActivePill />}
                          <span>{child.label}</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    );
                  })}
                </SidebarMenuSub>
              </CollapsibleContent></Collapsible>
  );
};

const NavUser = ({ user }: { user: UserData }) => {
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("");

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" className="cursor-default">
          <Avatar className="size-8 rounded-lg">
            <AvatarFallback className="rounded-lg">{initials}</AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-medium">{user.name}</span>
            <span className="truncate text-xs text-muted-foreground">
              {user.email}
            </span>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};

const AppSidebar = ({
  active,
  user,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  active: string;
  user: UserData;
}) => {
  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarLogo logo={sidebarData.logo} />
      </SidebarHeader>
      <SidebarContent className="overflow-hidden">
        <ScrollArea className="min-h-0 flex-1">
          {sidebarData.navGroups.map((group, groupIndex) => (
            <SidebarGroup
              key={group.title}
              className="animate-in duration-500 fade-in-0 fill-mode-both slide-in-from-left-2 motion-reduce:animate-none"
              style={{ animationDelay: `${groupIndex * 60}ms` }}
            >
              <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <NavMenuItem
                      key={item.label}
                      item={item}
                      active={active === item.href}
                    />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </ScrollArea>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
        <form action={logout}>
          <Button type="submit" variant="outline" className="w-full">
            Se déconnecter
          </Button>
        </form>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
};

const findTrail = (href: string) => {
  for (const group of sidebarData.navGroups) {
    for (const item of group.items) {
      if (item.href === href) return [group.title, item.label];
      const child = item.children?.find((entry) => entry.href === href);
      if (child) return [group.title, item.label, child.label];
    }
  }
  return ["Vue d’ensemble", "Tableau de bord"];
};

interface ApplicationShell1Props {
  className?: string;
  children: React.ReactNode;
  user: UserData;
  activeHref: string;
}

export function ApplicationShell1({
  className,
  children,
  user,
  activeHref,
}: ApplicationShell1Props) {
  const trail = findTrail(activeHref);

  return (
    <MotionConfig reducedMotion="user">
      <SidebarProvider className={cn(className)}>
        <AppSidebar active={activeHref} user={user} />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mx-2 hidden md:block"
            />
            <a href="/dashboard/clinique" className="flex items-center gap-2 md:hidden">
              <div className="relative size-8 shrink-0 overflow-hidden rounded-sm">
                <Image
                  src={sidebarData.logo.src}
                  alt={sidebarData.logo.alt}
                  fill
                  sizes="32px"
                  className="object-contain"
                />
              </div>
              <span className="font-semibold">{sidebarData.logo.title}</span>
            </a>
            <Breadcrumb className="hidden md:block">
              <BreadcrumbList>
                {trail.map((crumb, index) => {
                  const isLast = index === trail.length - 1;
                  return (
                    <React.Fragment key={`${crumb}-${index}`}>
                      {index > 0 && <BreadcrumbSeparator />}
                      <BreadcrumbItem
                        key={`${activeHref}-${crumb}`}
                        className="animate-in duration-300 fade-in-0 fill-mode-both slide-in-from-bottom-1 motion-reduce:animate-none"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        {isLast ? (
                          <BreadcrumbPage>{crumb}</BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink href="#">{crumb}</BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                    </React.Fragment>
                  );
                })}
              </BreadcrumbList>
            </Breadcrumb>
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
            <div
              key={activeHref}
              className="min-h-full flex-1 animate-in duration-500 ease-out fade-in-0 fill-mode-both slide-in-from-bottom-2 zoom-in-[0.99] motion-reduce:animate-none"
            >
              {children}
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </MotionConfig>
  );
}
