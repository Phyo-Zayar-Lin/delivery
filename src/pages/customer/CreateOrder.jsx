/* src/pages/customer/CreateOrder.jsx */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { parcelService } from '../../services/parcelService'; // အသစ်ပြင်ဆင်ထားသော ဗဟိုချက် API Layer အား သုံးစွဲခြင်း
import Input from '../../components/Input';
import Button from '../../components/Button';
import MapView from '../../components/MapView';

export const CreateOrder = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    pickupAddress: '',
    pickupLatitude: '16.8409', // Default: Kamayut Area
    pickupLongitude: '96.1735',
    receiverName: '',
    receiverPhone: '',
    deliveryAddress: '',
    deliveryLatitude: '16.7759', // Default: Downtown Area
    deliveryLongitude: '96.1596',
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Parcel title is required.';
    if (!formData.pickupAddress.trim()) newErrors.pickupAddress = 'Pickup point address is required.';
    if (!formData.receiverName.trim()) newErrors.receiverName = 'Recipient name is required.';
    if (!formData.receiverPhone.trim()) newErrors.receiverPhone = 'Recipient contact phone is required.';
    if (!formData.deliveryAddress.trim()) newErrors.deliveryAddress = 'Delivery drop-off address is required.';

    // Coordinates decimal matching numbers test
    const coordFields = ['pickupLatitude', 'pickupLongitude', 'deliveryLatitude', 'deliveryLongitude'];
    coordFields.forEach(field => {
      if (isNaN(Number(formData[field])) || formData[field] === '') {
        newErrors[field] = 'Must be a valid coordinate decimal.';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setApiError('');

    // Payload structured data mappings to align Backend Dto requirements
    const payload = {
      title: formData.title,
      description: formData.description,
      pickupAddress: formData.pickupAddress,
      pickupLatitude: parseFloat(formData.pickupLatitude),
      pickupLongitude: parseFloat(formData.pickupLongitude),
      receiverName: formData.receiverName,
      receiverPhone: formData.receiverPhone,
      deliveryAddress: formData.deliveryAddress,
      deliveryLatitude: parseFloat(formData.deliveryLatitude),
      deliveryLongitude: parseFloat(formData.deliveryLongitude),
    };

    try {
      // Backend controller configuration paths နှင့် ကိုက်ညီသော parcelService ကို ပြောင်းလဲခေါ်ယူခြင်း
      await parcelService.createParcel(payload);
      navigate('/customer/orders');
    } catch (error) {
      setApiError(
        error.response?.data?.message || 'Failed to dispatch parcel order. Please check role authorization permissions.'
      );
      setIsSubmitting(false);
    }
  };

  // MapView ဆီသို့ Reactive dynamic context စီးဆင်းရန် State data ပုံစံဖော်ခြင်း
  const mapPreviewData = {
    latitude: parseFloat(formData.pickupLatitude) || 16.8409,
    longitude: parseFloat(formData.pickupLongitude) || 96.1735,
    statusDescription: "Pickup Location Target",
    parcel: {
      destinationLatitude: parseFloat(formData.deliveryLatitude) || 16.7759,
      destinationLongitude: parseFloat(formData.deliveryLongitude) || 96.1596,
      deliveryAddress: formData.deliveryAddress || "Delivery Target Point"
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      {/* Page Title Header Section */}
      <div className="mb-6 text-left border-b border-slate-100 pb-4">
        <h1 className="text-xl font-bold text-slate-900 md:text-2xl">Ship New Parcel</h1>
        <p className="text-sm text-slate-500 mt-1">Register a new delivery manifest request into the system network.</p>
      </div>

      {apiError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-status-cancelled text-sm rounded-xl font-medium text-left flex items-center gap-2">
          <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{apiError}</span>
        </div>
      )}

      {/* Grid Display Splitting Forms layout and Viewports maps preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: ACTIONABLE FORMS DATA INPUT */}
        <form onSubmit={handleSubmit} noValidate className="space-y-6 lg:col-span-7">
          
          {/* SECTION 1: PARCEL SPECIFICATION */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 text-left shadow-xs">
            <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-50 pb-2">
              <span className="w-5 h-5 rounded-full bg-blue-50 text-brand-default flex items-center justify-center text-xs font-bold">1</span>
              Parcel Specifications
            </h2>
            <div className="space-y-4">
              <Input
                label="Parcel Title"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Electronic Gadget Components"
                error={errors.title}
                disabled={isSubmitting}
                required
              />
              <div className="flex flex-col gap-1.5 w-full">
                <label htmlFor="description" className="text-sm font-medium text-slate-800">
                  Item Description (Optional)
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Provide special fragile handling instructions..."
                  disabled={isSubmitting}
                  className="w-full font-sans text-sm px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none transition-all duration-200 focus:border-brand-default focus:ring-3 focus:ring-brand-default/15 min-h-[80px]"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: PICKUP DETAILS */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 text-left shadow-xs">
            <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-50 pb-2">
              <span className="w-5 h-5 rounded-full bg-blue-50 text-brand-default flex items-center justify-center text-xs font-bold">2</span>
              Pickup Manifest Details
            </h2>
            <div className="space-y-4">
              <Input
                label="Pickup Full Address"
                type="text"
                name="pickupAddress"
                value={formData.pickupAddress}
                onChange={handleChange}
                placeholder="No. 123, Pyay Road, Kamayut Township, Yangon"
                error={errors.pickupAddress}
                disabled={isSubmitting}
                required
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Pickup Latitude"
                  type="number"
                  step="any"
                  name="pickupLatitude"
                  value={formData.pickupLatitude}
                  onChange={handleChange}
                  error={errors.pickupLatitude}
                  disabled={isSubmitting}
                  required
                />
                <Input
                  label="Pickup Longitude"
                  type="number"
                  step="any"
                  name="pickupLongitude"
                  value={formData.pickupLongitude}
                  onChange={handleChange}
                  error={errors.pickupLongitude}
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: RECIPIENT & DROP-OFF DETAILS */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 text-left shadow-xs">
            <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-50 pb-2">
              <span className="w-5 h-5 rounded-full bg-blue-50 text-brand-default flex items-center justify-center text-xs font-bold">3</span>
              Recipient Drop-off Destinations
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Receiver Name"
                  type="text"
                  name="receiverName"
                  value={formData.receiverName}
                  onChange={handleChange}
                  placeholder="Daw Hla Hla"
                  error={errors.receiverName}
                  disabled={isSubmitting}
                  required
                />
                <Input
                  label="Receiver Phone Number"
                  type="tel"
                  name="receiverPhone"
                  value={formData.receiverPhone}
                  onChange={handleChange}
                  placeholder="09777888999"
                  error={errors.receiverPhone}
                  disabled={isSubmitting}
                  required
                />
              </div>
              
              <Input
                label="Delivery Full Address"
                type="text"
                name="deliveryAddress"
                value={formData.deliveryAddress}
                onChange={handleChange}
                placeholder="Bogyoke Aung San Road, Latha Township, Yangon"
                error={errors.deliveryAddress}
                disabled={isSubmitting}
                required
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Delivery Latitude"
                  type="number"
                  step="any"
                  name="deliveryLatitude"
                  value={formData.deliveryLatitude}
                  onChange={handleChange}
                  error={errors.deliveryLatitude}
                  disabled={isSubmitting}
                  required
                />
                <Input
                  label="Delivery Longitude"
                  type="number"
                  step="any"
                  name="deliveryLongitude"
                  value={formData.deliveryLongitude}
                  onChange={handleChange}
                  error={errors.deliveryLongitude}
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Dispatch Delivery Request Order
            </Button>
          </div>
        </form>

        {/* RIGHT COLUMN: STICKY VIEWPORT RENDERING THE LEAFLET MAPS */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4 text-left">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
              <svg className="w-4 h-4 text-brand-default" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
              Live Route Preview
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              ထည့်သွင်းထားသော Pickup နှင့် Delivery ကိုဩဒိနိတ်များအလိုက် မြေပုံပေါ်တွင် အလိုအလျောက် လမ်းကြောင်းဆွဲပြနေမည် ဖြစ်သည်။
            </p>
            <MapView trackingData={mapPreviewData} height="480px" />
          </div>
        </div>

      </div>
    </div>
  );
};

export default CreateOrder;