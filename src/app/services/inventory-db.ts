import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { UserDb } from './user-db';

const url = "/api/inventory/34898212"

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
}

@Injectable({
  providedIn: 'root'
})
export class InventoryDb {
  constructor(private http: HttpClient) { }

  public auth = inject(UserDb)

    getInventory() {
        return this.http.get(url + `?id=${this.auth.id()}` );
    }

    getInventoryById(id:string){
      return this.http.get(url + `/${id}?id=${this.auth.id()}`)
  
    }

    createInventory(item: any) {
        return this.http.post(url + `/new?id=${this.auth.id()}`, item, httpOptions);
    }

    editInventory(id:string,item:any){
      return this.http.put(url + "/edit/" + id + `?id=${this.auth.id()}`, item, httpOptions)
    }

    deleteInventory(id:string){
      return this.http.delete(url + "/delete/" + id + `?id=${this.auth.id()}`)
    }

    getFilteredInventory(filters:any){
      let params = new HttpParams()

      Object.entries(filters).forEach(([key,value]:[string,any]) => {
      if (value && value !== "" && value !== undefined && value !== null){
        params = params.set(key,value.toString())
      }
      })
      params = params.set('id',this.auth.id())

      return this.http.get(url, {params})
    }

}
