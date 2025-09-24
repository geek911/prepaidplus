import IndexDbRepository from "../features/shared/repository/index-db.repository.js";
import { createContainer, asClass } from "awilix";

const container = createContainer();

container.register({
    "index-db": asClass(IndexDbRepository).singleton(),
});

export default container;
