import { Component, inject } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { Inventory } from '../../../models/inventory';
import { InventoryDb } from '../../../services/inventory-db';
import { FormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UserDb } from '../../../services/user-db';

@Component({
  selector: 'app-inventory-edit',
  imports: [FormsModule,RouterLink],
  templateUrl: './inventory-edit.html',
  styleUrl: './inventory-edit.css'
})
export class InventoryEdit {
  categoryOptions:string[] = ["Vegetables", "Fruits", "Meat", "Dairy", "Grains", "Spices", "Beverages", "Frozen", "Canned", "Other"]
   locationOptions:string[] = ["Fridge", "Freezer", "Pantry", "Counter", "Cupboard"]
   unitOptions : string[] = ["pieces","kg","g","liters","ml","cups", "tbsp", "tsp", "dozen"]
  errorMessage:string = ''
  inventoryId:string =''

  public editing:Inventory = {
    ingredientName: '',
    quantity: 0,
    unit: '',
    category:'',
    purchaseDate:'',
    expirationDate:'',
    location:'',
    cost:0
  }

  public auth = inject(UserDb)
  private service = inject(InventoryDb)
  private router = inject(Router)
  private currentRoute = inject(ActivatedRoute)
    private modalService = inject(NgbModal)


  ngOnInit():void{
    this.currentRoute.params.subscribe(params => {
      const id = params['id'];
      if(id){
        this.inventoryId = id
        this.loadItem(id)
      }
    })
  }

  loadItem(inventoryId:string){
    this.service.getInventoryById(inventoryId)
    .subscribe({
      next:(response:any)=>{
        const itemObj = response.item
        this.editing = {
          ingredientName : itemObj.ingredientName,
          quantity: itemObj.quantity,
          unit:itemObj.unit,
          category:itemObj.category,
          purchaseDate: itemObj.purchaseDate
          ? itemObj.purchaseDate.split('T')[0]
          : '',
          expirationDate: itemObj.expirationDate
          ? itemObj.expirationDate.split('T')[0]
          : '',
          location:itemObj.location,
          cost: itemObj.cost
        }
      },
      error: (error)=>{
        this.errorMessage = error.message
      }
    })
  }

  updateItem(Modal:any):void{
    this.service.editInventory(this.inventoryId,this.editing)
    .subscribe({
      next:(response:any)=>{
        this.openNotificationDialog(Modal)
      },
      error:(error)=>{
        this.errorMessage = error.error.message
      }
    })
  }

  openNotificationDialog(content:any){
      const modalRef = this.modalService.open(content, {
        ariaLabelledBy: 'modal-basic-title',
        backdrop:'static',
        keyboard:false
      })

      modalRef.result.then(
        () => {
        this.router.navigate(['inventory-34898212'], {queryParams:{id:this.auth.id()}})
      })       
    }
}
