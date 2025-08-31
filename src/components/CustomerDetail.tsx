import React, { useState } from 'react';
import { Customer } from '../types';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  ArrowLeft, 
  Phone, 
  Mail, 
  MessageSquare, 
  Edit2, 
  Plus,
  Calendar,
  User,
  FileText
} from 'lucide-react';

interface CustomerDetailProps {
  customer: Customer;
  onBack: () => void;
}

export default function CustomerDetail({ customer, onBack }: CustomerDetailProps) {
  const { updateCustomer, addNote, statuses } = useData();
  const { user } = useAuth();
  const [newNote, setNewNote] = useState('');
  const [isEditingStatus, setIsEditingStatus] = useState(false);
  const [newStatus, setNewStatus] = useState(customer.status);

  const salesStatuses = statuses.filter(s => s.category === 'sales' && s.isActive);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNote.trim()) {
      addNote(customer.id, newNote.trim());
      setNewNote('');
    }
  };

  const handleStatusUpdate = () => {
    updateCustomer(customer.id, { status: newStatus });
    setIsEditingStatus(false);
  };

  const getStatusColor = (statusName: string) => {
    const status = statuses.find(s => s.name === statusName);
    return status?.color || '#6B7280';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {customer.firstName} {customer.lastName}
            </h1>
            <p className="text-gray-600">{customer.email}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={() => window.open(`tel:${customer.phone}`, '_self')}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
          >
            <Phone size={16} />
            <span>Ara</span>
          </button>
          <button
            onClick={() => window.open(`https://wa.me/${customer.phone.replace(/[^0-9]/g, '')}`, '_blank')}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center space-x-2"
          >
            <MessageSquare size={16} />
            <span>WhatsApp</span>
          </button>
        </div>
      </div>

      {/* Customer Info Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Basic Info */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Temel Bilgiler</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <User size={16} className="text-gray-400" />
              <span className="text-sm">{customer.firstName} {customer.lastName}</span>
            </div>
            <div className="flex items-center space-x-3">
              <Mail size={16} className="text-gray-400" />
              <span className="text-sm">{customer.email}</span>
            </div>
            <div className="flex items-center space-x-3">
              <Phone size={16} className="text-gray-400" />
              <span className="text-sm">{customer.phone}</span>
            </div>
            <div className="pt-2">
              <p className="text-sm text-gray-600">Ülke: {customer.country}</p>
              <p className="text-sm text-gray-600">Deneyim: {customer.investmentExperience}</p>
              <p className="text-sm text-gray-600">Risk Profili: {customer.riskProfile}</p>
            </div>
          </div>
        </div>

        {/* Status Management */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Statü Yönetimi</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Mevcut Statü:</span>
              <span 
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white"
                style={{ backgroundColor: getStatusColor(customer.status) }}
              >
                {customer.status}
              </span>
            </div>
            
            {isEditingStatus ? (
              <div className="space-y-2">
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {salesStatuses.map(status => (
                    <option key={status.id} value={status.name}>{status.name}</option>
                  ))}
                </select>
                <div className="flex space-x-2">
                  <button
                    onClick={handleStatusUpdate}
                    className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    Kaydet
                  </button>
                  <button
                    onClick={() => setIsEditingStatus(false)}
                    className="flex-1 bg-gray-100 text-gray-700 py-2 px-3 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                  >
                    İptal
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsEditingStatus(true)}
                className="w-full bg-blue-50 text-blue-700 py-2 px-3 rounded-lg hover:bg-blue-100 transition-colors text-sm flex items-center justify-center space-x-2"
              >
                <Edit2 size={16} />
                <span>Statü Değiştir</span>
              </button>
            )}
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Zaman Çizelgesi</h3>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <Calendar size={16} className="text-gray-400" />
              <div>
                <p className="text-sm font-medium">Oluşturulma</p>
                <p className="text-xs text-gray-500">
                  {new Date(customer.createdAt).toLocaleString('tr-TR')}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Calendar size={16} className="text-gray-400" />
              <div>
                <p className="text-sm font-medium">Son Güncelleme</p>
                <p className="text-xs text-gray-500">
                  {new Date(customer.updatedAt).toLocaleString('tr-TR')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notes Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">Notlar ve Yorumlar</h3>
            <span className="text-sm text-gray-500">{customer.notes.length} not</span>
          </div>
        </div>
        
        <div className="p-6">
          {/* Add Note Form */}
          <form onSubmit={handleAddNote} className="mb-6">
            <div className="flex space-x-3">
              <textarea
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Yeni not ekleyin..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={3}
              />
              <button
                type="submit"
                disabled={!newNote.trim()}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 h-fit"
              >
                <Plus size={16} />
                <span>Ekle</span>
              </button>
            </div>
          </form>

          {/* Notes List */}
          <div className="space-y-4">
            {customer.notes.map((note) => (
              <div key={note.id} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <FileText size={16} className="text-gray-400 mt-1" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">{note.content}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(note.createdAt).toLocaleString('tr-TR')} - {note.createdBy}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            
            {customer.notes.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <FileText size={48} className="mx-auto mb-2 text-gray-300" />
                <p>Henüz not eklenmemiş</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}