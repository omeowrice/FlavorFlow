import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

const url = "/api/inventory"

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
}

@Injectable({
  providedIn: 'root'
})
export class InventoryDb {
  constructor(private http: HttpClient) { }

    getInventory() {
        return this.http.get(url);
    }

    getInventoryById(id:string){
      return this.http.get(url + `/${id}`)
  
    }

    createInventory(item: any) {
        return this.http.post(url + "/new", item, httpOptions);
    }

    editInventory(id:string,item:any){
      return this.http.put(url + "/edit/" + id, item, httpOptions)
    }

    deleteInventory(id:string){
      return this.http.delete(url + "/delete/" + id)
    }

    getFilteredInventory(filters:any){
      let params = new HttpParams()

      Object.entries(filters).forEach(([key,value]:[string,any]) => {
      if (value && value !== "" && value !== undefined && value !== null){
        params = params.set(key,value.toString())
      }
      })

      return this.http.get(url, {params})
    }

    getInventoryDashboard(){
      console.log("Making request to:", url + "/dashboard");
      return this.http.get(url + "/dashboard",{withCredentials:true})
    }

    getCategories(){
      return this.http.get(url + "/categories", {withCredentials:true})
    }
  
}
