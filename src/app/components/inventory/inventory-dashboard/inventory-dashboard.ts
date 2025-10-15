import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { InventoryDb } from '../../../services/inventory-db';
import { FormsModule } from '@angular/forms';
import { ExpiryDaysPipe } from '../../../pipes/expiry-days-pipe';

@Component({
  selector: 'app-inventory-dashboard',
  imports: [ RouterLink, FormsModule, ExpiryDaysPipe, DatePipe],
  templateUrl: './inventory-dashboard.html',
  styleUrl: './inventory-dashboard.css'
})
export class InventoryDashboard {
  expiringItems:any[] = []
  lowStockItems:any[] = []
  inventoryCount = 0
  totalValue:number = 0
  absentIngredients = []

  allseasons = []
  selectedSeason = ''

  private service = inject(InventoryDb)

  ngOnInit(){
    this.loadStatistics()
    
  }

  loadStatistics(){
    this.service.getInventoryDashboard().subscribe({
      next:(data:any)=>{
        console.log(data,"stats")
        this.expiringItems = data.expiring
        this.lowStockItems = data.lowstock
        this.inventoryCount = data.inventoryCount
        this.totalValue = data.totalValue
      },
      error:(error)=>{
        console.error("dashboard error:",error)
      }
    })

  }
 }
