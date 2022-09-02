import React from 'react';
import './App.css';
import {ThemeProvider} from "@emotion/react";
import {theme} from "./theme";
import {ToastContainer} from "react-toastify";
import {ConsusGlobalStyles, SidebarProvider, toastContainerConfig} from "@consus/react-ui-v2";
import {ConsusFormGlobalStyles} from "@consus/react-forms-v2";
import { Routes } from './routes';
// @ts-ignore
import './shared/dateformat.spanish';
import {PokeCollectionSidebar} from "./core/PokeCollectionSidebar";

function App() {
    return (
    <div>
      <ThemeProvider theme={theme}>
          <SidebarProvider>
              <PokeCollectionSidebar />
              <ToastContainer {...toastContainerConfig as any} />
              <ConsusGlobalStyles />
              <ConsusFormGlobalStyles />
              <Routes />
          </SidebarProvider>
      </ThemeProvider>
    </div>
  );
}

export default App;
