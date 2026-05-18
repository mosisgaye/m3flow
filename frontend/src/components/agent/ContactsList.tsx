
import React, { useState } from 'react';
import { Search, Plus, Mail, Phone, MapPin, Star, MoreVertical, ChevronDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Contact } from '@/types/agent';

interface ContactsListProps {
  contacts: Contact[];
  contactSearchTerm: string;
  setContactSearchTerm: (term: string) => void;
  selectedContactCategory: string;
  setSelectedContactCategory: (category: string) => void;
  setSelectedContact: (contact: Contact) => void;
  setShowCallModal: (show: boolean) => void;
  setShowEmailModal: (show: boolean) => void;
  getTierColor: (tier: string) => string;
}

const ContactsList: React.FC<ContactsListProps> = ({
  contacts,
  contactSearchTerm,
  setContactSearchTerm,
  selectedContactCategory,
  setSelectedContactCategory,
  setSelectedContact,
  setShowCallModal,
  setShowEmailModal,
  getTierColor
}) => {
  const [showAllContacts, setShowAllContacts] = useState(false);

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(contactSearchTerm.toLowerCase()) ||
                         contact.company.toLowerCase().includes(contactSearchTerm.toLowerCase()) ||
                         contact.email.toLowerCase().includes(contactSearchTerm.toLowerCase()) ||
                         contact.phone.includes(contactSearchTerm);
    
    const matchesCategory = selectedContactCategory === 'all' || 
                           contact.category.toLowerCase() === selectedContactCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Limiter à 3 contacts si showAllContacts est false
  const displayedContacts = showAllContacts ? filteredContacts : filteredContacts.slice(0, 3);

  return (
    <>
      {/* Contact Search - Plus d'espacement */}
      <div className="p-4 border-b border-border bg-card" style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}>
        <div className="flex space-x-3 mb-4">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Rechercher contacts..." 
              value={contactSearchTerm}
              onChange={(e) => setContactSearchTerm(e.target.value)}
              className="bg-input border-border text-foreground pl-10 text-sm"
              style={{ backgroundColor: '#1a1a1a', borderColor: '#333333' }}
            />
          </div>
          <Button variant="outline" size="sm" className="flex-shrink-0 border-border hover:bg-muted px-4">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        
        {/* Contact Categories - Plus d'espacement */}
        <div className="space-y-2">
          {[
            { id: 'all', name: 'Tous contacts', count: 156, color: 'bg-muted' },
            { id: 'vip', name: 'VIP', count: 23, color: 'bg-purple-500' },
            { id: 'enterprise', name: 'Enterprise', count: 45, color: 'bg-modern-blue' },
            { id: 'prospect', name: 'Prospects', count: 34, color: 'bg-modern-green' }
          ].map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedContactCategory(category.id)}
              className={`w-full flex items-center justify-between p-3 rounded text-sm transition-colors ${
                selectedContactCategory === category.id
                  ? 'text-black'
                  : 'hover:bg-muted text-muted-foreground'
              }`}
              style={selectedContactCategory === category.id ? { backgroundColor: '#00d084', color: '#000000' } : {}}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div className={`w-2 h-2 rounded flex-shrink-0 ${category.color}`}></div>
                <span className="truncate">{category.name}</span>
              </div>
              <span className="ml-2 flex-shrink-0">{category.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Enhanced Contacts List - Limité à 3 + bouton "Voir plus" */}
      <div className="flex-1 overflow-y-auto bg-background" style={{ backgroundColor: '#0a0a0a' }}>
        {displayedContacts.map((contact, index) => (
          <div
            key={contact.id}
            className="p-4 border-b border-border hover:bg-card/50 cursor-pointer transition-colors"
            style={{ borderColor: '#333333' }}
          >
            <div className="space-y-4">
              {/* Contact Header */}
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className="font-medium truncate text-foreground">{contact.name}</h3>
                    <Badge className={`text-xs ${getTierColor(contact.category)}`} variant="outline">
                      {contact.category}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{contact.company}</p>
                  <p className="text-xs text-muted-foreground truncate">{contact.role}</p>
                </div>
                <div className="flex items-center space-x-1 ml-2 flex-shrink-0">
                  <Star className="w-3 h-3 text-warning" />
                  <span className="text-xs text-foreground">{contact.satisfaction}</span>
                </div>
              </div>
              
              {/* Contact Details */}
              <div className="text-xs text-muted-foreground space-y-2">
                <div className="flex items-center space-x-2">
                  <Mail className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">{contact.email}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-3 h-3 flex-shrink-0" />
                  <span>{contact.phone}</span>
                </div>
              </div>

              {/* Contact Meta */}
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{contact.interactions} interactions</span>
                <span className="text-muted-foreground">Vu {contact.lastContact}</span>
              </div>
              
              {/* Quick Actions - Plus d'espacement */}
              <div className="flex items-center space-x-3">
                <Button
                  onClick={() => {
                    setSelectedContact(contact);
                    setShowCallModal(true);
                  }}
                  size="sm"
                  className="flex-1 text-black text-xs py-2"
                  style={{ backgroundColor: '#00d084' }}
                >
                  <Phone className="w-3 h-3 mr-2" />
                  Appeler
                </Button>
                <Button
                  onClick={() => {
                    setSelectedContact(contact);
                    setShowEmailModal(true);
                  }}
                  size="sm"
                  className="flex-1 bg-modern-blue hover:bg-blue-700 text-white text-xs py-2"
                >
                  <Mail className="w-3 h-3 mr-2" />
                  Email
                </Button>
              </div>
            </div>
          </div>
        ))}

        {/* Bouton "Voir plus" si il y a plus de 3 contacts */}
        {filteredContacts.length > 3 && !showAllContacts && (
          <div className="p-4 border-b border-border" style={{ borderColor: '#333333' }}>
            <Button
              onClick={() => setShowAllContacts(true)}
              variant="outline"
              className="w-full border-border hover:bg-muted text-foreground py-3"
            >
              <ChevronDown className="w-4 h-4 mr-2" />
              Voir plus ({filteredContacts.length - 3} contacts)
            </Button>
          </div>
        )}

        {/* Bouton "Voir moins" si tous les contacts sont affichés */}
        {showAllContacts && filteredContacts.length > 3 && (
          <div className="p-4">
            <Button
              onClick={() => setShowAllContacts(false)}
              variant="outline"
              className="w-full border-border hover:bg-muted text-foreground py-3"
            >
              Voir moins
            </Button>
          </div>
        )}
      </div>
    </>
  );
};

export default ContactsList;
