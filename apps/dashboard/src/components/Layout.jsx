import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar, SidebarBody, SidebarLink } from "./ui/sidebar";
import { Mail, Briefcase, MessageSquare } from "lucide-react";
import { motion } from "framer-motion";

export const Layout = () => {
  const [open, setOpen] = useState(false);

    const isGmailConnected = !!localStorage.getItem('google_access_token');
    const isOutlookConnected = !!localStorage.getItem('outlook_access_token');
  
    const links = [
      {
        label: "Gmail",
        href: isGmailConnected ? "/dashboard?provider=gmail" : "/gmail",
        match: ["/gmail"],
        icon: (
          <Mail className="h-5 w-5 flex-shrink-0" />
        ),
      },
      {
        label: "Outlook",
        href: isOutlookConnected ? "/dashboard?provider=outlook" : "/outlook",
        match: ["/outlook"],
        icon: (
          <Briefcase className="h-5 w-5 flex-shrink-0" />
        ),
      },
    {
      label: "WhatsApp",
      href: "/whatsapp",
      icon: (
        <MessageSquare className="h-5 w-5 flex-shrink-0" />
      ),
    },
  ];

  return (
    <div className="flex flex-col md:flex-row bg-[#09090b] w-full h-screen overflow-hidden">
      <Sidebar open={open} setOpen={setOpen} animate={true}>
        <SidebarBody className="justify-between gap-10 bg-transparent">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            {open ? <Logo /> : <LogoIcon />}
            <div className="mt-8 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink key={idx} link={link} />
              ))}
            </div>
          </div>
          <div>
            <SidebarLink
              link={{
                label: "User Settings",
                href: "#",
                icon: (
                  <div className="h-7 w-7 flex-shrink-0 rounded-full bg-white/10 flex items-center justify-center text-white text-xs border border-white/10">U</div>
                ),
              }}
            />
          </div>
        </SidebarBody>
      </Sidebar>
      <div className="flex-1 w-full h-full relative overflow-hidden bg-[#09090b] flex flex-col md:pt-2 md:pr-2 md:pb-2">
        <div className="flex-1 h-full rounded-none md:rounded-2xl border-0 md:border md:border-white/5 overflow-y-auto bg-[#0a0a0a] shadow-xl">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export const Logo = () => {
  return (
    <div className="font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20 px-2">
      <div className="h-5 w-6 bg-white rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-medium text-white whitespace-pre text-lg"
      >
        Stealth
      </motion.span>
    </div>
  );
};

export const LogoIcon = () => {
  return (
    <div className="font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20 px-2">
      <div className="h-5 w-6 bg-white rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
    </div>
  );
};

export default Layout;
