import NotFoundPage from "../features/shared/templates/not-found.f7";
import Home from "../features/home/presentation/templates/home.f7";
import Reports from "../features/reports/presentation/templates/reports.f7";

var routes = [
    {
        name: "home",
        path: "/",
        component: Home,
    },
    {
        name: "reports",
        path: "/reports",
        component: Reports,
    },
    {
        path: "(.*)",
        component: NotFoundPage,
    },
];

export default routes;
