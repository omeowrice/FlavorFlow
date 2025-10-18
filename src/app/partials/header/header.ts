import { Component, inject, computed, Signal } from '@angular/core';
import { UserDb } from '../../services/user-db';
import { RouterLink, Router} from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header {
  public service = inject(UserDb)
  private router = inject(Router)
  private modalService = inject(NgbModal)


  logout(Modal:any){
      this.service.logout()
      .subscribe({
        next: (data:any)=>{
        this.service.nglogout()
        this.openNotificationDialog(Modal)
      }, 
      error:(error)=>{
        console.log(error)
      }})
      
  }

  openNotificationDialog(content:any){
      const modalRef = this.modalService.open(content, {
        ariaLabelledBy: 'modal-basic-title',
        backdrop:'static',
        keyboard:false
      })

      modalRef.result.then(
        () => {
        this.router.navigate(['login-34898212'],{queryParams:{id:this.service.id()}})
      })       
    }



}
