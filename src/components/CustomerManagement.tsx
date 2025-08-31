import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { Customer } from '../types';
import { Plus, Edit2, Trash2, Phone, Mail, MessageSquare } from 'lucide-react';
import CustomerForm from './CustomerForm';
import CustomerDetail from './CustomerDetail';

export default function CustomerManagement() {
  const { customers, deleteCustomer, statuses } = useData();
  const { user } = useAuth();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [filter, setFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Filter customers based on user role
  const getFilteredCustomers = () => {
    let filteredCustomers = customers;

    // Role-based filtering
    if (user?.role === 'sales') {
      filteredCustomers = customers.filter(c => c.salesConsultant === user.id);
    } else if (user?.role === 'investment') {
      filteredCustomers = customers.filter(c => c.investmentExpert === user.id);
    }

    // Search filter
    if (filter) {
      filteredCustomers = filteredCustomers.filter(customer =>
        customer.firstName.toLowerCase().includes(filter.toLowerCase()) ||
        customer.lastName.toLowerCase().includes(filter.toLowerCase()) ||
        customer.email.toLowerCase().includes(filter.toLowerCase()) ||
        customer.phone.includes(filter)
      );
    }

    // Status filter
    if (statusFilter) {
      filteredCustomers = filteredCustomers.filter(customer => 
        customer.status === statusFilter
      );
    }

    return filteredCustomers;
  };

  const filteredCustomers = getFilteredCustomers();
  const salesStatuses = statuses.filter(s => s.category === 'sales' && s.isActive);

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setIsFormOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Bu müşteriyi silmek istediğinizden emin misiniz?')) {
      deleteCustomer(id);
    }
  };

  const getStatusColor = (statusName: string) => {
    const status = statuses.find(s => s.name === statusName);
    return status?.color || '#6B7280';
  };

  if (selectedCustomer) {
    return (
      <CustomerDetail 
        customer={selectedCustomer} 
        onBack={() => setSelectedCustomer(null)} 
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {user?.role === 'sales' ? 'Müşterilerim' : 
             user?.role === 'investment' ? 'Hesaplarım' : 'Müşteri Yönetimi'}
          </h1>
          <p className="text-gray-600">
            {filteredCustomers.length} müşteri listeleniyor
          </p>
        </div>
        
        {(user?.role === 'sales' || user?.role === 'super-admin' || user?.role === 'admin') && (
          <button
            onClick={() => {
              setEditingCustomer(null);
              setIsFormOpen(true);
            }}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus size={20} />
            <span>Yeni Müşteri</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <input
              type="text"
              placeholder="Müşteri ara..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Tüm Statüler</option>
              {salesStatuses.map(status => (
                <option key={status.id} value={status.name}>{status.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Customer Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Müşteri</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">İletişim</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Statü</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Risk Profili</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Oluşturma</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCustomers.map((customer) => (
                <tr 
                  key={customer.id} 
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => setSelectedCustomer(customer)}
                >
                  <td className="py-3 px-4">
                    <div>
                      <p className="font-medium text-gray-800">
                        {customer.firstName} {customer.lastName}
                      </p>
                      <p className="text-sm text-gray-500">{customer.country}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      <Phone size={16} className="text-gray-400" />
                      <span className="text-sm">{customer.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2 mt-1">
                      <Mail size={16} className="text-gray-400" />
                      <span className="text-sm">{customer.email}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span 
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white"
                      style={{ backgroundColor: getStatusColor(customer.status) }}
                    >
                      {customer.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      customer.riskProfile === 'Düşük' ? 'bg-green-100 text-green-800' :
                      customer.riskProfile === 'Orta' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {customer.riskProfile}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-500">
                    {new Date(customer.createdAt).toLocaleDateString('tr-TR')}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(`tel:${customer.phone}`, '_self');
                        }}
                        className="p-1 text-green-600 hover:bg-green-50 rounded"
                        title="Ara"
                      >
                        <Phone size={16} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(`https://wa.me/${customer.phone.replace(/[^0-9]/g, '')}`, '_blank');
                        }}
                        className="p-1 text-green-600 hover:bg-green-50 rounded"
                        title="WhatsApp"
                      >
                        <MessageSquare size={16} />
                      </button>
                      {(user?.role === 'super-admin' || user?.role === 'admin' || 
                        (user?.role === 'sales' && customer.salesConsultant === user.id)) && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(customer);
                            }}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                            title="Düzenle"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(customer.id);
                            }}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                            title="Sil"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Form Modal */}
      {isFormOpen && (
        <CustomerForm
          customer={editingCustomer}
          onClose={() => {
            setIsFormOpen(false);
            setEditingCustomer(null);
          }}
        />
      )}
    </div>
  );
}