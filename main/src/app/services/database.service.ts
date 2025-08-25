import { Injectable } from '@angular/core';
import { from, Observable } from 'rxjs';

export interface DatabaseConfig {
    name: string;
    version: number;
    stores: {
        [key: string]: {
            keyPath: string;
            indexes?: { name: string; keyPath: string; options?: IDBIndexParameters }[];
        };
    };
}

@Injectable({ providedIn: 'root' })
export class DatabaseService {
    private db: IDBDatabase | null = null;
    private readonly config: DatabaseConfig = {
        name: 'InventoryDB',
        version: 1,
        stores: {
            products: {
                keyPath: 'id',
                indexes: [
                    { name: 'category', keyPath: 'category' },
                    { name: 'location', keyPath: 'location' },
                    { name: 'status', keyPath: 'status' },
                    { name: 'supplier', keyPath: 'supplier' }
                ]
            },
            movements: {
                keyPath: 'id',
                indexes: [
                    { name: 'productId', keyPath: 'productId' },
                    { name: 'type', keyPath: 'type' },
                    { name: 'date', keyPath: 'date' },
                    { name: 'responsible', keyPath: 'responsible' }
                ]
            },
            categories: {
                keyPath: 'id'
            },
            locations: {
                keyPath: 'id'
            },
            suppliers: {
                keyPath: 'id'
            },
            users: {
                keyPath: 'id'
            }
        }
    };

    constructor() {
        this.initDatabase().catch(error => {
            console.error('Error initializing database:', error);
        });
    }

    // Método para verificar si la base de datos está lista
    isDatabaseReady(): boolean {
        return this.db !== null;
    }

    // Método para esperar a que la base de datos esté lista
    waitForDatabase(): Promise<void> {
        if (this.db) {
            return Promise.resolve();
        }
        return this.initDatabase();
    }

    private initDatabase(): Promise<void> {
        if (this.db) {
            return Promise.resolve();
        }
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.config.name, this.config.version);

            request.onerror = () => {
                console.error('Error opening database:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                console.log('Database opened successfully');
                this.seedInitialData();
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;
                console.log('Database upgrade needed');

                // Create object stores
                Object.keys(this.config.stores).forEach(storeName => {
                    if (!db.objectStoreNames.contains(storeName)) {
                        const storeConfig = this.config.stores[storeName];
                        const store = db.createObjectStore(storeName, { keyPath: storeConfig.keyPath, autoIncrement: true });

                        // Create indexes
                        if (storeConfig.indexes) {
                            storeConfig.indexes.forEach(index => {
                                store.createIndex(index.name, index.keyPath, index.options);
                            });
                        }
                    }
                });
            };
        });
    }

    private seedInitialData(): void {
        // Check if data already exists
        this.getCount('products').subscribe(count => {
            if (count === 0) {
                this.seedProducts();
                this.seedCategories();
                this.seedLocations();
                this.seedSuppliers();
                this.seedMovements();
            }
        });
    }

    private seedProducts(): void {
        const initialProducts = [
            {
                name: 'Laptop HP Pavilion',
                description: 'Laptop HP Pavilion 15" Intel Core i5, 8GB RAM, 256GB SSD',
                category: 'Electrónicos',
                stock: 25,
                price: 899.99,
                location: 'Almacén A',
                status: 'active',
                minStock: 5,
                supplier: 'HP Inc.',
                barcode: '1234567890123',
                sku: 'LAP-HP-001',
                createdAt: new Date('2024-01-15'),
                updatedAt: new Date('2024-01-15')
            },
            {
                name: 'Mouse Inalámbrico Logitech',
                description: 'Mouse Logitech M185 inalámbrico, 1000 DPI',
                category: 'Accesorios',
                stock: 150,
                price: 19.99,
                location: 'Almacén B',
                status: 'active',
                minStock: 20,
                supplier: 'Logitech',
                barcode: '1234567890124',
                sku: 'ACC-MOU-001',
                createdAt: new Date('2024-01-10'),
                updatedAt: new Date('2024-01-10')
            },
            {
                name: 'Teclado Mecánico Corsair',
                description: 'Teclado Corsair K70 RGB con switches Cherry MX Red',
                category: 'Accesorios',
                stock: 3,
                price: 129.99,
                location: 'Almacén A',
                status: 'active',
                minStock: 10,
                supplier: 'Corsair',
                barcode: '1234567890125',
                sku: 'ACC-TEC-001',
                createdAt: new Date('2024-01-05'),
                updatedAt: new Date('2024-01-05')
            },
            {
                name: 'Monitor Samsung 24"',
                description: 'Monitor Samsung 24" Full HD, 1920x1080, 60Hz',
                category: 'Monitores',
                stock: 12,
                price: 199.99,
                location: 'Almacén C',
                status: 'active',
                minStock: 5,
                supplier: 'Samsung',
                barcode: '1234567890126',
                sku: 'MON-SAM-001',
                createdAt: new Date('2024-01-20'),
                updatedAt: new Date('2024-01-20')
            },
            {
                name: 'Impresora HP LaserJet Pro',
                description: 'Impresora HP LaserJet Pro M404n, monocromática',
                category: 'Impresoras',
                stock: 8,
                price: 299.99,
                location: 'Almacén B',
                status: 'active',
                minStock: 3,
                supplier: 'HP Inc.',
                barcode: '1234567890127',
                sku: 'IMP-HP-001',
                createdAt: new Date('2024-01-12'),
                updatedAt: new Date('2024-01-12')
            },
            {
                name: 'Disco Duro Externo 1TB',
                description: 'Disco duro externo Western Digital 1TB USB 3.0',
                category: 'Almacenamiento',
                stock: 45,
                price: 59.99,
                location: 'Almacén A',
                status: 'active',
                minStock: 15,
                supplier: 'Western Digital',
                barcode: '1234567890128',
                sku: 'ALM-WD-001',
                createdAt: new Date('2024-01-18'),
                updatedAt: new Date('2024-01-18')
            },
            {
                name: 'Router WiFi TP-Link',
                description: 'Router WiFi TP-Link Archer C7, AC1750',
                category: 'Redes',
                stock: 18,
                price: 89.99,
                location: 'Almacén C',
                status: 'active',
                minStock: 8,
                supplier: 'TP-Link',
                barcode: '1234567890130',
                sku: 'RED-TPL-001',
                createdAt: new Date('2024-01-22'),
                updatedAt: new Date('2024-01-22')
            },
            {
                name: 'Microsoft Office 365',
                description: 'Licencia Microsoft Office 365 Business',
                category: 'Software',
                stock: 50,
                price: 99.99,
                location: 'Almacén A',
                status: 'active',
                minStock: 10,
                supplier: 'Microsoft',
                barcode: '1234567890131',
                sku: 'SOF-MIC-001',
                createdAt: new Date('2024-01-25'),
                updatedAt: new Date('2024-01-25')
            },
            {
                name: 'Silla de Oficina Ergonómica',
                description: 'Silla de oficina ergonómica con respaldo ajustable',
                category: 'Mobiliario',
                stock: 15,
                price: 299.99,
                location: 'Almacén B',
                status: 'active',
                minStock: 5,
                supplier: 'Mobiliario Pro',
                barcode: '1234567890132',
                sku: 'MOB-SIL-001',
                createdAt: new Date('2024-01-28'),
                updatedAt: new Date('2024-01-28')
            },
            {
                name: 'Papel A4 500 hojas',
                description: 'Papel A4 blanco, 80g, 500 hojas por paquete',
                category: 'Papelería',
                stock: 200,
                price: 8.99,
                location: 'Almacén C',
                status: 'active',
                minStock: 50,
                supplier: 'Papelería Central',
                barcode: '1234567890133',
                sku: 'PAP-A4-001',
                createdAt: new Date('2024-01-30'),
                updatedAt: new Date('2024-01-30')
            }
        ];

        initialProducts.forEach(product => {
            this.add('products', product).subscribe();
        });
    }

    private seedCategories(): void {
        const categories = [
            { name: 'Electrónicos', description: 'Productos electrónicos' },
            { name: 'Accesorios', description: 'Accesorios de computadora' },
            { name: 'Monitores', description: 'Monitores y pantallas' },
            { name: 'Impresoras', description: 'Impresoras y escáneres' },
            { name: 'Almacenamiento', description: 'Discos duros y memorias' },
            { name: 'Redes', description: 'Equipos de red' },
            { name: 'Software', description: 'Programas y licencias' },
            { name: 'Mobiliario', description: 'Muebles de oficina' },
            { name: 'Papelería', description: 'Artículos de papelería' },
            { name: 'Herramientas', description: 'Herramientas y equipos' },
            { name: 'Seguridad', description: 'Equipos de seguridad' },
            { name: 'Iluminación', description: 'Sistemas de iluminación' },
            { name: 'Climatización', description: 'Aires acondicionados y ventilación' },
            { name: 'Telecomunicaciones', description: 'Equipos de telecomunicaciones' },
            { name: 'Audio y Video', description: 'Equipos de audio y video' },
            { name: 'Otros', description: 'Otros productos' }
        ];

        categories.forEach(category => {
            this.add('categories', category).subscribe();
        });
    }

    private seedLocations(): void {
        const locations = [
            { name: 'Almacén A', description: 'Almacén principal' },
            { name: 'Almacén B', description: 'Almacén secundario' },
            { name: 'Almacén C', description: 'Almacén de accesorios' },
            { name: 'Oficina Central', description: 'Oficina principal' },
            { name: 'Sucursal Norte', description: 'Sucursal norte de la ciudad' },
            { name: 'Sucursal Sur', description: 'Sucursal sur de la ciudad' },
            { name: 'Depósito Central', description: 'Depósito principal' },
            { name: 'Sala de Servidores', description: 'Sala de equipos informáticos' },
            { name: 'Taller de Reparación', description: 'Taller de mantenimiento' },
            { name: 'Showroom', description: 'Sala de exhibición' }
        ];

        locations.forEach(location => {
            this.add('locations', location).subscribe();
        });
    }

    private seedSuppliers(): void {
        const suppliers = [
            { name: 'HP Inc.', contact: 'contacto@hp.com', phone: '+1-800-HP' },
            { name: 'Logitech', contact: 'contacto@logitech.com', phone: '+1-800-LOGI' },
            { name: 'Corsair', contact: 'contacto@corsair.com', phone: '+1-800-CORSAIR' },
            { name: 'Samsung', contact: 'contacto@samsung.com', phone: '+1-800-SAMSUNG' },
            { name: 'Western Digital', contact: 'contacto@wd.com', phone: '+1-800-WD' },
            { name: 'TP-Link', contact: 'contacto@tplink.com', phone: '+1-800-TPLINK' },
            { name: 'Microsoft', contact: 'contacto@microsoft.com', phone: '+1-800-MICROSOFT' },
            { name: 'Mobiliario Pro', contact: 'contacto@mobiliariopro.com', phone: '+1-800-MOBILIARIO' },
            { name: 'Papelería Central', contact: 'contacto@papeleria.com', phone: '+1-800-PAPELERIA' },
            { name: 'Apple', contact: 'contacto@apple.com', phone: '+1-800-APPLE' },
            { name: 'Dell', contact: 'contacto@dell.com', phone: '+1-800-DELL' },
            { name: 'Lenovo', contact: 'contacto@lenovo.com', phone: '+1-800-LENOVO' },
            { name: 'Asus', contact: 'contacto@asus.com', phone: '+1-800-ASUS' },
            { name: 'Acer', contact: 'contacto@acer.com', phone: '+1-800-ACER' },
            { name: 'Canon', contact: 'contacto@canon.com', phone: '+1-800-CANON' },
            { name: 'Epson', contact: 'contacto@epson.com', phone: '+1-800-EPSON' }
        ];

        suppliers.forEach(supplier => {
            this.add('suppliers', supplier).subscribe();
        });
    }

    private seedMovements(): void {
        const movements = [
            {
                productId: 1,
                productName: 'Laptop HP Pavilion',
                type: 'entry',
                quantity: 25,
                price: 899.99,
                supplier: 'HP Inc.',
                responsible: 'Admin',
                date: new Date('2024-01-15'),
                reason: 'Compra inicial'
            },
            {
                productId: 2,
                productName: 'Mouse Inalámbrico Logitech',
                type: 'entry',
                quantity: 150,
                price: 19.99,
                supplier: 'Logitech',
                responsible: 'Admin',
                date: new Date('2024-01-10'),
                reason: 'Compra inicial'
            },
            {
                productId: 3,
                productName: 'Teclado Mecánico Corsair',
                type: 'exit',
                quantity: 2,
                price: 129.99,
                responsible: 'Usuario',
                date: new Date('2024-01-20'),
                reason: 'Venta'
            }
        ];

        movements.forEach(movement => {
            this.add('movements', movement).subscribe();
        });
    }

    // CRUD Operations
    add<T>(storeName: string, data: T): Observable<T> {
        return from(this.waitForDatabase().then(() => {
            return new Promise<T>((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }

                const transaction = this.db.transaction([storeName], 'readwrite');
                const store = transaction.objectStore(storeName);
                const request = store.add(data);

                request.onsuccess = () => {
                    resolve(data);
                };

                request.onerror = () => {
                    reject(request.error);
                };
            });
        }));
    }

    get<T>(storeName: string, id: number): Observable<T | undefined> {
        return from(this.waitForDatabase().then(() => {
            return new Promise<T | undefined>((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }

                const transaction = this.db.transaction([storeName], 'readonly');
                const store = transaction.objectStore(storeName);
                const request = store.get(id);

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = () => {
                    reject(request.error);
                };
            });
        }));
    }

    getAll<T>(storeName: string): Observable<T[]> {
        return from(this.waitForDatabase().then(() => {
            return new Promise<T[]>((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }

                const transaction = this.db.transaction([storeName], 'readonly');
                const store = transaction.objectStore(storeName);
                const request = store.getAll();

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = () => {
                    reject(request.error);
                };
            });
        }));
    }

    update<T>(storeName: string, id: number, data: Partial<T>): Observable<T | undefined> {
        return from(this.waitForDatabase().then(() => {
            return new Promise<T | undefined>((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }

                const transaction = this.db.transaction([storeName], 'readwrite');
                const store = transaction.objectStore(storeName);
                const getRequest = store.get(id);

                getRequest.onsuccess = () => {
                    const existing = getRequest.result;
                    if (existing) {
                        const updated = { ...existing, ...data };
                        const putRequest = store.put(updated);
                        putRequest.onsuccess = () => resolve(updated);
                        putRequest.onerror = () => reject(putRequest.error);
                    } else {
                        resolve(undefined);
                    }
                };

                getRequest.onerror = () => {
                    reject(getRequest.error);
                };
            });
        }));
    }

    delete(storeName: string, id: number): Observable<boolean> {
        return from(this.waitForDatabase().then(() => {
            return new Promise<boolean>((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }

                const transaction = this.db.transaction([storeName], 'readwrite');
                const store = transaction.objectStore(storeName);
                const request = store.delete(id);

                request.onsuccess = () => {
                    resolve(true);
                };

                request.onerror = () => {
                    reject(request.error);
                };
            });
        }));
    }

    getCount(storeName: string): Observable<number> {
        return from(this.waitForDatabase().then(() => {
            return new Promise<number>((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }

                const transaction = this.db.transaction([storeName], 'readonly');
                const store = transaction.objectStore(storeName);
                const request = store.count();

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = () => {
                    reject(request.error);
                };
            });
        }));
    }

    query<T>(storeName: string, indexName: string, value: any): Observable<T[]> {
        return from(this.waitForDatabase().then(() => {
            return new Promise<T[]>((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }

                const transaction = this.db.transaction([storeName], 'readonly');
                const store = transaction.objectStore(storeName);
                const index = store.index(indexName);
                const request = index.getAll(value);

                request.onsuccess = () => {
                    resolve(request.result);
                };

                request.onerror = () => {
                    reject(request.error);
                };
            });
        }));
    }

    // Utility methods
    clearDatabase(): Observable<void> {
        return from(this.waitForDatabase().then(() => {
            return new Promise<void>((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }

                const transaction = this.db.transaction(Object.keys(this.config.stores), 'readwrite');
                const promises: Promise<void>[] = [];

                Object.keys(this.config.stores).forEach(storeName => {
                    const store = transaction.objectStore(storeName);
                    const request = store.clear();
                    promises.push(new Promise<void>((res, rej) => {
                        request.onsuccess = () => res();
                        request.onerror = () => rej(request.error);
                    }));
                });

                Promise.all(promises).then(() => resolve()).catch(reject);
            });
        }));
    }

    exportData(): Observable<any> {
        const exportData: any = {};
        
        return from(this.waitForDatabase().then(() => {
            return new Promise<any>((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }

                const promises: Promise<any>[] = [];

                Object.keys(this.config.stores).forEach(storeName => {
                    promises.push(
                        this.getAll(storeName).toPromise().then(data => {
                            exportData[storeName] = data;
                        })
                    );
                });

                Promise.all(promises).then(() => resolve(exportData)).catch(reject);
            });
        }));
    }

    importData(data: any): Observable<void> {
        return from(this.waitForDatabase().then(() => {
            return new Promise<void>((resolve, reject) => {
                if (!this.db) {
                    reject(new Error('Database not initialized'));
                    return;
                }

                const promises: Promise<void>[] = [];

                Object.keys(data).forEach(storeName => {
                    if (this.config.stores[storeName]) {
                        const storeData = data[storeName];
                        storeData.forEach((item: any) => {
                            promises.push(this.add(storeName, item).toPromise());
                        });
                    }
                });

                Promise.all(promises).then(() => resolve()).catch(reject);
            });
        }));
    }
}
