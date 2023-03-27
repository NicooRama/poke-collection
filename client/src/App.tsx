import React from 'react';
import './App.css';
import {ThemeProvider} from "@emotion/react";
import {theme} from "./theme";
import {ToastContainer} from "react-toastify";
import {ConsusGlobalStyles, SidebarProvider, toastContainerConfig} from "@consus/react-ui-v2";
import {ConsusFormGlobalStyles} from "@consus/react-forms-v2";
import {Routes} from './routes';
// @ts-ignore
import './shared/dateformat.spanish';
import {PokeCollectionSidebar} from "./core/PokeCollectionSidebar";
import {QueryClient, QueryClientProvider} from 'react-query';
import {ErrorBoundary} from 'react-error-boundary';
import {ErrorPage} from "./shared/components/error-page/ErrorPage";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: Infinity,
            refetchOnMount: true,
            refetchOnWindowFocus: false,
        },
    },
})

function App() {
    return (
        <div>
            <ThemeProvider theme={theme}>
                <QueryClientProvider client={queryClient}>
                    <SidebarProvider>
                        <PokeCollectionSidebar/>
                        <ToastContainer {...toastContainerConfig as any} />
                        <ConsusGlobalStyles/>
                        <ConsusFormGlobalStyles/>
                        <ErrorBoundary
                            FallbackComponent={ErrorPage}
                            onReset={() => {
                                // reset the state of your app so the error doesn't happen again
                            }}
                        >
                            <Routes/>
                        </ErrorBoundary>
                    </SidebarProvider>
                </QueryClientProvider>
            </ThemeProvider>
        </div>
    );
}

export default App;
