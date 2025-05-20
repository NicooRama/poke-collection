// vite.config.ts
import { defineConfig } from "file:///F:/Proyectos/poke-collection/client/node_modules/vite/dist/node/index.js";
import { VitePWA } from "file:///F:/Proyectos/poke-collection/client/node_modules/vite-plugin-pwa/dist/index.js";
import react from "file:///F:/Proyectos/poke-collection/client/node_modules/@vitejs/plugin-react/dist/index.mjs";
var basename = "/poke-collection";
var manifestForPlugin = {
  registerType: "prompt",
  includeAssets: ["favicon.ico", "apple-touch-icon.png", "masked-icon.svg"],
  manifest: {
    name: "PokeCollection",
    short_name: "PokeCollection",
    description: "",
    icons: [
      {
        "src": `${basename}/icons/manifest-icon-192.maskable.png`,
        "sizes": "192x192",
        "type": "image/png",
        "purpose": "any"
      },
      {
        "src": `${basename}/icons/manifest-icon-192.maskable.png`,
        "sizes": "192x192",
        "type": "image/png",
        "purpose": "maskable"
      },
      {
        "src": `${basename}/icons/manifest-icon-512.maskable.png`,
        "sizes": "512x512",
        "type": "image/png",
        "purpose": "any"
      },
      {
        "src": `${basename}/icons/manifest-icon-512.maskable.png`,
        "sizes": "512x512",
        "type": "image/png",
        "purpose": "maskable"
      }
    ],
    theme_color: "transparent",
    background_color: "#e8ebf2",
    display: "standalone",
    scope: basename,
    start_url: basename,
    orientation: "portrait"
  }
};
var vite_config_default = defineConfig({
  base: `${basename}/`,
  plugins: [react(), VitePWA(manifestForPlugin)],
  build: {
    outDir: "./build"
  },
  server: {
    proxy: {
      [`${basename}/api`]: {
        target: "http://localhost:4000",
        changeOrigin: true,
        secure: false
      }
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJGOlxcXFxQcm95ZWN0b3NcXFxccG9rZS1jb2xsZWN0aW9uXFxcXGNsaWVudFwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRjpcXFxcUHJveWVjdG9zXFxcXHBva2UtY29sbGVjdGlvblxcXFxjbGllbnRcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Y6L1Byb3llY3Rvcy9wb2tlLWNvbGxlY3Rpb24vY2xpZW50L3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSAndml0ZSdcclxuaW1wb3J0IHtWaXRlUFdBLCBWaXRlUFdBT3B0aW9uc30gZnJvbSBcInZpdGUtcGx1Z2luLXB3YVwiO1xyXG5pbXBvcnQgcmVhY3QgZnJvbSAnQHZpdGVqcy9wbHVnaW4tcmVhY3QnXHJcblxyXG5jb25zdCBiYXNlbmFtZSA9ICcvcG9rZS1jb2xsZWN0aW9uJztcclxuXHJcbmNvbnN0IG1hbmlmZXN0Rm9yUGx1Z2luOiBQYXJ0aWFsPFZpdGVQV0FPcHRpb25zPiA9IHtcclxuICByZWdpc3RlclR5cGU6IFwicHJvbXB0XCIsXHJcbiAgaW5jbHVkZUFzc2V0czogW1wiZmF2aWNvbi5pY29cIiwgXCJhcHBsZS10b3VjaC1pY29uLnBuZ1wiLCBcIm1hc2tlZC1pY29uLnN2Z1wiXSxcclxuICBtYW5pZmVzdDoge1xyXG4gICAgbmFtZTogXCJQb2tlQ29sbGVjdGlvblwiLFxyXG4gICAgc2hvcnRfbmFtZTogXCJQb2tlQ29sbGVjdGlvblwiLFxyXG4gICAgZGVzY3JpcHRpb246IFwiXCIsXHJcbiAgICBpY29uczogW1xyXG4gICAgICB7XHJcbiAgICAgICAgXCJzcmNcIjogYCR7YmFzZW5hbWV9L2ljb25zL21hbmlmZXN0LWljb24tMTkyLm1hc2thYmxlLnBuZ2AsXHJcbiAgICAgICAgXCJzaXplc1wiOiBcIjE5MngxOTJcIixcclxuICAgICAgICBcInR5cGVcIjogXCJpbWFnZS9wbmdcIixcclxuICAgICAgICBcInB1cnBvc2VcIjogXCJhbnlcIlxyXG4gICAgICB9LFxyXG4gICAgICB7XHJcbiAgICAgICAgXCJzcmNcIjogYCR7YmFzZW5hbWV9L2ljb25zL21hbmlmZXN0LWljb24tMTkyLm1hc2thYmxlLnBuZ2AsXHJcbiAgICAgICAgXCJzaXplc1wiOiBcIjE5MngxOTJcIixcclxuICAgICAgICBcInR5cGVcIjogXCJpbWFnZS9wbmdcIixcclxuICAgICAgICBcInB1cnBvc2VcIjogXCJtYXNrYWJsZVwiXHJcbiAgICAgIH0sXHJcbiAgICAgIHtcclxuICAgICAgICBcInNyY1wiOiBgJHtiYXNlbmFtZX0vaWNvbnMvbWFuaWZlc3QtaWNvbi01MTIubWFza2FibGUucG5nYCxcclxuICAgICAgICBcInNpemVzXCI6IFwiNTEyeDUxMlwiLFxyXG4gICAgICAgIFwidHlwZVwiOiBcImltYWdlL3BuZ1wiLFxyXG4gICAgICAgIFwicHVycG9zZVwiOiBcImFueVwiXHJcbiAgICAgIH0sXHJcbiAgICAgIHtcclxuICAgICAgICBcInNyY1wiOiBgJHtiYXNlbmFtZX0vaWNvbnMvbWFuaWZlc3QtaWNvbi01MTIubWFza2FibGUucG5nYCxcclxuICAgICAgICBcInNpemVzXCI6IFwiNTEyeDUxMlwiLFxyXG4gICAgICAgIFwidHlwZVwiOiBcImltYWdlL3BuZ1wiLFxyXG4gICAgICAgIFwicHVycG9zZVwiOiBcIm1hc2thYmxlXCJcclxuICAgICAgfVxyXG4gICAgXSxcclxuICAgIHRoZW1lX2NvbG9yOiBcInRyYW5zcGFyZW50XCIsXHJcbiAgICBiYWNrZ3JvdW5kX2NvbG9yOiBcIiNlOGViZjJcIixcclxuICAgIGRpc3BsYXk6IFwic3RhbmRhbG9uZVwiLFxyXG4gICAgc2NvcGU6IGJhc2VuYW1lLFxyXG4gICAgc3RhcnRfdXJsOiBiYXNlbmFtZSxcclxuICAgIG9yaWVudGF0aW9uOiBcInBvcnRyYWl0XCIsXHJcbiAgfSxcclxufTtcclxuXHJcbi8vIGh0dHBzOi8vdml0ZWpzLmRldi9jb25maWcvXHJcbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XHJcbiAgYmFzZTogYCR7YmFzZW5hbWV9L2AsXHJcbiAgcGx1Z2luczogW3JlYWN0KCksIFZpdGVQV0EobWFuaWZlc3RGb3JQbHVnaW4pXSxcclxuICBidWlsZDoge1xyXG4gICAgb3V0RGlyOiAnLi9idWlsZCdcclxuICB9LFxyXG4gIHNlcnZlcjoge1xyXG4gICAgcHJveHk6IHtcclxuICAgICAgW2Ake2Jhc2VuYW1lfS9hcGlgXToge1xyXG4gICAgICAgIHRhcmdldDogXCJodHRwOi8vbG9jYWxob3N0OjQwMDBcIixcclxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXHJcbiAgICAgICAgc2VjdXJlOiBmYWxzZSxcclxuICAgICAgfVxyXG4gICAgfVxyXG4gIH0sXHJcbn0pXHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBbVMsU0FBUyxvQkFBb0I7QUFDaFUsU0FBUSxlQUE4QjtBQUN0QyxPQUFPLFdBQVc7QUFFbEIsSUFBTSxXQUFXO0FBRWpCLElBQU0sb0JBQTZDO0FBQUEsRUFDakQsY0FBYztBQUFBLEVBQ2QsZUFBZSxDQUFDLGVBQWUsd0JBQXdCLGlCQUFpQjtBQUFBLEVBQ3hFLFVBQVU7QUFBQSxJQUNSLE1BQU07QUFBQSxJQUNOLFlBQVk7QUFBQSxJQUNaLGFBQWE7QUFBQSxJQUNiLE9BQU87QUFBQSxNQUNMO0FBQUEsUUFDRSxPQUFPLEdBQUcsUUFBUTtBQUFBLFFBQ2xCLFNBQVM7QUFBQSxRQUNULFFBQVE7QUFBQSxRQUNSLFdBQVc7QUFBQSxNQUNiO0FBQUEsTUFDQTtBQUFBLFFBQ0UsT0FBTyxHQUFHLFFBQVE7QUFBQSxRQUNsQixTQUFTO0FBQUEsUUFDVCxRQUFRO0FBQUEsUUFDUixXQUFXO0FBQUEsTUFDYjtBQUFBLE1BQ0E7QUFBQSxRQUNFLE9BQU8sR0FBRyxRQUFRO0FBQUEsUUFDbEIsU0FBUztBQUFBLFFBQ1QsUUFBUTtBQUFBLFFBQ1IsV0FBVztBQUFBLE1BQ2I7QUFBQSxNQUNBO0FBQUEsUUFDRSxPQUFPLEdBQUcsUUFBUTtBQUFBLFFBQ2xCLFNBQVM7QUFBQSxRQUNULFFBQVE7QUFBQSxRQUNSLFdBQVc7QUFBQSxNQUNiO0FBQUEsSUFDRjtBQUFBLElBQ0EsYUFBYTtBQUFBLElBQ2Isa0JBQWtCO0FBQUEsSUFDbEIsU0FBUztBQUFBLElBQ1QsT0FBTztBQUFBLElBQ1AsV0FBVztBQUFBLElBQ1gsYUFBYTtBQUFBLEVBQ2Y7QUFDRjtBQUdBLElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQzFCLE1BQU0sR0FBRyxRQUFRO0FBQUEsRUFDakIsU0FBUyxDQUFDLE1BQU0sR0FBRyxRQUFRLGlCQUFpQixDQUFDO0FBQUEsRUFDN0MsT0FBTztBQUFBLElBQ0wsUUFBUTtBQUFBLEVBQ1Y7QUFBQSxFQUNBLFFBQVE7QUFBQSxJQUNOLE9BQU87QUFBQSxNQUNMLENBQUMsR0FBRyxRQUFRLE1BQU0sR0FBRztBQUFBLFFBQ25CLFFBQVE7QUFBQSxRQUNSLGNBQWM7QUFBQSxRQUNkLFFBQVE7QUFBQSxNQUNWO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFDRixDQUFDOyIsCiAgIm5hbWVzIjogW10KfQo=
