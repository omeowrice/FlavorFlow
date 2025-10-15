import { Routes } from '@angular/router';
import { UserRegister } from './components/user/user-register/user-register';
import { UserLogin } from './components/user/user-login/user-login';
import { RecipeList } from './components/recipe/recipe-list/recipe-list';
import { RecipeEdit } from './components/recipe/recipe-edit/recipe-edit';
import { RecipeNew } from './components/recipe/recipe-new/recipe-new';
import { RecipeView } from './components/recipe/recipe-view/recipe-view';
import { NotFound } from './components/errors/not-found/not-found';
import { AccessDenied } from './components/errors/access-denied/access-denied';
import { InventoryEdit } from './components/inventory/inventory-edit/inventory-edit';
import { InventoryList } from './components/inventory/inventory-list/inventory-list';
import { InventoryNew } from './components/inventory/inventory-new/inventory-new';
import { InventoryDashboard } from './components/inventory/inventory-dashboard/inventory-dashboard';

export const routes: Routes = [
    {path:"register-34898212", component:UserRegister},
    {path:"login-34898212",component:UserLogin},
    { path: "recipes-34898212", component: RecipeList,},
    { path:"recipes/new-34898212", component: RecipeNew},
    { path: "recipes/view-34898212/:id", component: RecipeView},
    { path: "recipes/edit-34898212/:id", component: RecipeEdit},
    { path:"access-denied", component:AccessDenied},
    { path: "inventory-34898212", component: InventoryList},
            { path: "inventory/new-34898212", component: InventoryNew},
            { path: "inventory/edit-34898212/:id", component: InventoryEdit},
                        { path: "inventory/dashboard-34898212", component:InventoryDashboard},

                { path: "**", component: NotFound},

];
