import {ToastContainer} from "react-toastify";
import {ErrorPage, SidebarProvider, toastContainerConfig} from "@consus/react-ui";
import {Routes} from './routes';
import './shared/dateformat.spanish';
import {PokeCollectionSidebar} from "./core/PokeCollectionSidebar";
import {QueryClient, QueryClientProvider} from 'react-query';
import {ErrorBoundary} from 'react-error-boundary';
import {NavigationBridge} from "./core/routing/NavigationBridge";
import "./core/moment.config";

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
            <QueryClientProvider client={queryClient}>
                <NavigationBridge />
                <SidebarProvider>
                    <ToastContainer {...toastContainerConfig as any} />
                    {/*
                      * El contenido va DENTRO del sidebar a propósito: `AppSidebar`
                      * arma una fila flex con la navegación y su contenido. Como
                      * hermano posterior, el `<Routes/>` caía debajo del aside
                      * sticky y quedaba fuera de la ventana.
                      */}
                    <PokeCollectionSidebar>
                        <ErrorBoundary
                            FallbackComponent={({resetErrorBoundary}) => <ErrorPage onClick={resetErrorBoundary}/>}
                            onReset={() => {
                                // reset the state of your app so the error doesn't happen again
                            }}
                        >
                            <Routes/>
                        </ErrorBoundary>
                    </PokeCollectionSidebar>
                </SidebarProvider>
            </QueryClientProvider>
        </div>
    );
}

export default App;
