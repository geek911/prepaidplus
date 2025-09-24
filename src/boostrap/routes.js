import NotFoundPage from "../features/shared/templates/not-found.f7";
import Home from "../features/home/presentation/templates/home.f7";

var routes = [
    {
        name: "home",
        path: "/",
        component: Home,
    },
    {
        path: "(.*)",
        component: NotFoundPage,
    },
];

export default routes;
