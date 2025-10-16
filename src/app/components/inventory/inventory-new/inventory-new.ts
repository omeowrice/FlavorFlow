import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Inventory } from '../../../models/inventory';
import { FormsModule } from '@angular/forms';
import { InventoryDb } from '../../../services/inventory-db';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-inventory-new',
  imports: [RouterLink, FormsModule],
  templateUrl: './inventory-new.html',
  styleUrl: './inventory-new.css'
})
export class InventoryNew {
  public categoryOptions:string[] = ["Vegetables", "Fruits", "Meat", "Dairy", "Grains", "Spices", "Beverages", "Frozen", "Canned", "Other"]
  public locationOptions:string[] = ["Fridge", "Freezer", "Pantry", "Counter", "Cupboard"]
  public unitOptions : string[] = ["pieces","kg","g","liters","ml","cups", "tbsp", "tsp", "dozen"]
  errorMessage:string = ''

  public newItem:Inventory = {
    ingredientName: '',
    quantity: 0,
    unit: '',
    category:'',
    purchaseDate:'',
    expirationDate:'',
    location:'',
    cost:0
  }

  private service = inject(InventoryDb)
  private router = inject(Router)
    private modalService = inject(NgbModal)


  addItem(Modal:any){
    this.service.createInventory(this.newItem)
    .subscribe({
      next:(response:any)=>{
        this.openNotificationDialog(Modal)
      },
      error: (error) => {
        console.log(error)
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
        this.router.navigate(['inventory-34898212'])
      })       
    }


}
