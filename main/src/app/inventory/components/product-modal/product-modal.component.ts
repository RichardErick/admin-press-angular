import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import { Product } from '../../products/product.service';

@Component({
  selector: 'app-product-modal',
  templateUrl: './product-modal.component.html',
  styleUrls: ['./product-modal.component.scss']
})
export class ProductModalComponent implements OnInit {
  @Input() product?: Product;
  @Input() isEditMode: boolean = false;
  @Output() productSaved = new EventEmitter<Product>();

  productForm: FormGroup;
  categories = [
    'Electrónicos', 'Ropa', 'Hogar', 'Deportes', 'Libros', 'Juguetes',
    'Alimentos', 'Bebidas', 'Cuidado Personal', 'Automotriz', 'Jardín',
    'Oficina', 'Mascotas', 'Salud', 'Belleza', 'Otros'
  ];
  suppliers = [
    'Proveedor A', 'Proveedor B', 'Proveedor C', 'Proveedor D', 'Proveedor E',
    'Proveedor F', 'Proveedor G', 'Proveedor H', 'Proveedor I', 'Proveedor J',
    'Proveedor K', 'Proveedor L', 'Proveedor M', 'Proveedor N', 'Proveedor O',
    'Proveedor P'
  ];
  locations = [
    'Almacén A', 'Almacén B', 'Almacén C', 'Almacén D', 'Almacén E',
    'Almacén F', 'Almacén G', 'Almacén H', 'Almacén I', 'Almacén J'
  ];
  units = ['Unidad', 'Kg', 'Litro', 'Metro', 'Caja', 'Paquete', 'Docena'];
  statuses = ['active', 'inactive', 'discontinued'];

  constructor(
    private fb: FormBuilder,
    public activeModal: NgbActiveModal
  ) {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      category: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      supplier: ['', Validators.required],
      location: ['', Validators.required],
      sku: ['', [Validators.required, Validators.minLength(3)]],
      barcode: [''],
      minStock: [0, [Validators.required, Validators.min(0)]],
      maxStock: [100, [Validators.required, Validators.min(1)]],
      unit: ['Unidad', Validators.required],
      status: ['active', Validators.required],
      imageUrl: ['']
    });
  }

  ngOnInit(): void {
    if (this.product && this.isEditMode) {
      this.productForm.patchValue(this.product);
    }
  }

  generateSKU(): void {
    const category = this.productForm.get('category')?.value;
    const name = this.productForm.get('name')?.value;
    
    if (category && name) {
      const categoryCode = category.substring(0, 3).toUpperCase();
      const nameCode = name.substring(0, 3).toUpperCase();
      const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      const sku = `${categoryCode}-${nameCode}-${randomNum}`;
      this.productForm.patchValue({ sku });
    }
  }

  generateBarcode(): void {
    const barcode = Math.floor(Math.random() * 1000000000000).toString().padStart(12, '0');
    this.productForm.patchValue({ barcode });
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      const formData = this.productForm.value;
      
      // Validar que maxStock sea mayor que minStock
      if (formData.maxStock <= formData.minStock) {
        Swal.fire({
          icon: 'error',
          title: 'Error de Validación',
          text: 'El stock máximo debe ser mayor que el stock mínimo',
          confirmButtonColor: '#3085d6'
        });
        return;
      }

      // Validar que el stock actual esté entre min y max
      if (formData.stock < formData.minStock || formData.stock > formData.maxStock) {
        Swal.fire({
          icon: 'warning',
          title: 'Stock Fuera de Rango',
          text: 'El stock actual está fuera del rango mínimo-máximo recomendado',
          confirmButtonColor: '#3085d6'
        });
      }

      const product: Product = {
        ...formData,
        id: this.product?.id || Date.now(),
        createdAt: this.product?.createdAt || new Date(),
        updatedAt: new Date()
      };

      this.productSaved.emit(product);
      this.activeModal.close(product);
    } else {
      this.markFormGroupTouched();
      Swal.fire({
        icon: 'error',
        title: 'Formulario Inválido',
        text: 'Por favor, complete todos los campos requeridos correctamente',
        confirmButtonColor: '#3085d6'
      });
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.productForm.controls).forEach(key => {
      const control = this.productForm.get(key);
      control?.markAsTouched();
    });
  }

  close(): void {
    Swal.fire({
      title: '¿Estás seguro?',
      text: 'Los cambios no guardados se perderán',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, salir',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.activeModal.dismiss();
      }
    });
  }
}
