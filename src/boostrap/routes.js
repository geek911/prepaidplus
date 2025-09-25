import NotFoundPage from "../features/shared/templates/not-found.f7";
import Home from "../features/home/presentation/templates/home.f7";
import Reports from "../features/reports/presentation/templates/reports.f7";
import Users from "../features/users/presentation/templates/users.f7";
import UserForm from "../features/users/presentation/templates/user-form-simple.f7";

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
        name: "users",
        path: "/users",
        component: Users,
    },
    {
        name: "user-form",
        path: "/users/create",
        component: UserForm,
    },
    {
        path: "(.*)",
        component: NotFoundPage,
    },
];

export default routes;
