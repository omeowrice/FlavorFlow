import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { InventoryDb } from '../../../services/inventory-db';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { ExpiryDaysPipe } from '../../../pipes/expiry-days-pipe';
import { LowStockPipe } from '../../../pipes/low-stock-pipe';

@Component({
  selector: 'app-inventory-list',
  imports: [RouterLink, FormsModule, CommonModule, DatePipe, ExpiryDaysPipe,LowStockPipe],
  templateUrl: './inventory-list.html',
  styleUrl: './inventory-list.css'
})
export class InventoryList {
    public categoryOptions:string[] = ["Vegetables", "Fruits", "Meat", "Dairy", "Grains", "Spices", "Beverages", "Frozen", "Canned", "Other"]
    public locationOptions:string[] =  ["Fridge", "Freezer", "Pantry", "Counter", "Cupboard"]
    public filters = signal({
      search:'',
      filt_category: '',
      filt_location:'',
      sorting: 'createdDate',
      direction: 1
    })

    public enableDirection:boolean = false

    public allitems = signal<any[]>([])
    public totalValue = ''

    private service = inject(InventoryDb)
    private router = inject(Router)
    private modalService = inject(NgbModal)

    ngOnInit(){
      this.loadInventory()
    }

    loadInventory(){
      this.service.getInventory()
      .subscribe({
        next: (response:any) => {
          this.allitems.set(response.allitems)
          this.totalValue = response.totalValue
        },
        error: (error) => {
          console.log(error)
        }
      })
    }

    onSearchBarChange(attribute:string,value:any){
      this.filters.set({
        ...this.filters(),
        [attribute] : value
      })
      this.service.getFilteredInventory(this.filters())
      .subscribe({
        next: (response:any) => {
          this.allitems.set(response.allitems)
        },
        error:(error)=>{
          console.log(error)
        }
      })
    }

    clearFilter(){
      const nofilter = {
      search:'',
      filt_category: '',
      filt_location:'',
      sorting:'createdDate',
      direction:1
    }
      this.filters.set(nofilter)
      this.loadInventory()

    }

    deleteItem(inventoryId:string, Modal:any){
      this.service.deleteInventory(inventoryId)
      .subscribe({
        next:(response:any) => {
          this.openNotificationDialog(Modal)
          this.loadInventory()
        },
        error:(error)=>{
          console.log(error)
        }
      })
    }

    editItem(id:string){
      this.router.navigate(['inventory/edit-34898212',id])
    }

    openConfirmationDialog(content: any, inventoryId:string, notifModal:any) {
    const modalRef = this.modalService.open(content, {
      ariaLabelledBy: 'modal-basic-title'
    });

    modalRef.result.then((result) => {
      if (result === 'yes') {
        this.deleteItem(inventoryId, notifModal)
        this.loadInventory()
      } else {
        return
      }
    }).catch((error) => {
      console.log('Delete Confirmation dismissed:', error);
    });
  }

  openNotificationDialog(content:any){
      const modalRef = this.modalService.open(content, {
        ariaLabelledBy: 'modal-basic-title',
        backdrop:'static',
        keyboard:false
      })

      modalRef.result.then(
        () => { 
          return
      })       
    }


}
