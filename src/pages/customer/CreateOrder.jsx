import React, { useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { parcelService } from '../../services/parcelService';
import { calculateDistance, calculateExpressFee, INTER_CITY_RATES } from '../../utils/geoUtils';
import Input from '../../components/Input';
import Button from '../../components/Button';
import MapView from '../../components/MapView';
import InvoiceModal from '../../components/InvoiceModal';

// 🎯 Enterprise-grade UI Icons Injection
import { 
  AlertTriangle, 
  Compass, 
  Bike, 
  Bus, 
  Package, 
  MapPin, 
  UserPlus, 
  Scale, 
  Calculator, 
  Map,
  Zap
} from 'lucide-react';

export const CreateOrder = () => {
  const navigate = useNavigate();
  const lookupTimerRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    pickupAddress: '',
    pickupLatitude: '16.8409',
    pickupLongitude: '96.1735',
    receiverName: '',
    receiverPhone: '',
    deliveryAddress: '',
    deliveryLatitude: '16.7759',
    deliveryLongitude: '96.1596',
    weightCategory: 'light',
    deliveryType: 'intra-city', 
    targetCityCode: 'ayeyarwady',
  });

  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);
  const [createdInvoiceData, setCreatedInvoiceData] = useState(null);

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const cleanAddress = (address) => {
    return address ? address.trim() : "";
  };

  const distanceKM = useMemo(() => {
    const lat1 = parseFloat(formData.pickupLatitude);
    const lon1 = parseFloat(formData.pickupLongitude);
    const lat2 = parseFloat(formData.deliveryLatitude);
    const lon2 = parseFloat(formData.deliveryLongitude);

    if (isNaN(lat1) || isNaN(lon1) || isNaN(lat2) || isNaN(lon2)) {
      return 0;
    }
    return parseFloat(calculateDistance(lat1, lon1, lat2, lon2).toFixed(2));
  }, [formData.pickupLatitude, formData.pickupLongitude, formData.deliveryLatitude, formData.deliveryLongitude]);

  const expressDeliveryFee = useMemo(() => {
    return calculateExpressFee({
      deliveryType: formData.deliveryType,
      distanceKM: distanceKM,
      weightCategory: formData.weightCategory,
      targetCityCode: formData.targetCityCode 
    });
  }, [formData.deliveryType, distanceKM, formData.weightCategory, formData.targetCityCode]);

  const selectedCityDetails = useMemo(() => {
    if (formData.deliveryType === 'intra-city') return null;
    return INTER_CITY_RATES.find(c => c.code === formData.targetCityCode) || { name: 'Default State', rate: 4000 };
  }, [formData.deliveryType, formData.targetCityCode]);

  const handleAddressGeocode = async (fieldName, addressText) => {
    const fullAddress = cleanAddress(addressText);
    if (!fullAddress || fullAddress.length < 3) return;

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullAddress)}&limit=1`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        const newLat = parseFloat(lat).toFixed(6).toString();
        const newLon = parseFloat(lon).toFixed(6).toString();
        
        setFormData((prev) => {
          const updatedData = { ...prev };
          if (fieldName === 'pickupAddress') {
            updatedData.pickupLatitude = newLat;
            updatedData.pickupLongitude = newLon;
          } else if (fieldName === 'deliveryAddress') {
            updatedData.deliveryLatitude = newLat;
            updatedData.deliveryLongitude = newLon;
          }
          return updatedData;
        });

        if (fieldName === 'pickupAddress') {
          setErrors(prev => ({ ...prev, pickupLatitude: '', pickupLongitude: '' }));
        } else if (fieldName === 'deliveryAddress') {
          setErrors(prev => ({ ...prev, deliveryLatitude: '', deliveryLongitude: '' }));
        }
      }
    } catch (error) {
      console.error("Geocoding API error:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');

    if (name === 'pickupAddress' || name === 'deliveryAddress') {
      if (lookupTimerRef.current) {
        clearTimeout(lookupTimerRef.current);
      }
      lookupTimerRef.current = setTimeout(() => {
        handleAddressGeocode(name, value);
      }, 800); 
    }
  };

  const handleDeliveryTypeChange = (type) => {
    setFormData(prev => ({ ...prev, deliveryType: type }));
    setTimeout(() => {
      handleAddressGeocode('pickupAddress', formData.pickupAddress);
      handleAddressGeocode('deliveryAddress', formData.deliveryAddress);
    }, 50);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Parcel title is required.';
    if (!formData.pickupAddress.trim()) newErrors.pickupAddress = 'Pickup point address is required.';
    if (!formData.receiverName.trim()) newErrors.receiverName = 'Recipient name is required.';
    
    const phoneTrimmed = formData.receiverPhone.trim().replace(/\+/g, '');
    const phoneRegex = /^\d{8,12}$/;
    if (!formData.receiverPhone.trim()) {
      newErrors.receiverPhone = 'Recipient contact phone is required.';
    } else if (!phoneRegex.test(phoneTrimmed)) {
      newErrors.receiverPhone = 'Phone number must be between 8 to 12 digits.';
    }

    if (!formData.deliveryAddress.trim()) newErrors.deliveryAddress = 'Delivery drop-off address is required.';

    const coordFields = ['pickupLatitude', 'pickupLongitude', 'deliveryLatitude', 'deliveryLongitude'];
    coordFields.forEach(field => {
      if (isNaN(Number(formData[field])) || formData[field] === '') {
        newErrors[field] = 'Must be a valid coordinate decimal.';
      }
    });

    if (!agreedToTerms) {
      newErrors.terms = 'You must agree to the terms and privacy policy to proceed.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setApiError('');

    const finalPickupAddress = cleanAddress(formData.pickupAddress);
    const finalDeliveryAddress = cleanAddress(formData.deliveryAddress);

    const payload = {
      title: formData.title,
      description: formData.description,
      pickupAddress: finalPickupAddress,
      pickupLatitude: parseFloat(formData.pickupLatitude),
      pickupLongitude: parseFloat(formData.pickupLongitude),
      receiverName: formData.receiverName,
      receiverPhone: formData.receiverPhone,
      deliveryAddress: finalDeliveryAddress,
      deliveryLatitude: parseFloat(formData.deliveryLatitude),
      deliveryLongitude: parseFloat(formData.deliveryLongitude),
      weightCategory: formData.weightCategory,
      deliveryFee: expressDeliveryFee,
      isExpress: true,
      deliveryType: formData.deliveryType,
      targetCity: formData.deliveryType === 'inter-city' ? selectedCityDetails?.name : 'Local'
    };

    try {
      const savedParcel = await parcelService.createParcel(payload);
      setCreatedInvoiceData({
        ...savedParcel,
        deliveryFee: expressDeliveryFee,
        distanceKM: distanceKM,
        weightCategory: formData.weightCategory,
        deliveryType: formData.deliveryType,
        targetCity: formData.deliveryType === 'inter-city' ? selectedCityDetails?.name : 'Local'
      });
      setShowInvoice(true);
      setIsSubmitting(false);
    } catch (error) {
      setApiError(
        error.response?.data?.message || 'Failed to dispatch parcel order. Please check role authorization permissions.'
      );
      setIsSubmitting(false);
    }
  };

  const handleCloseInvoice = () => {
    setShowInvoice(false);
    navigate('/customer/orders');
  };

  const mapPreviewData = {
    latitude: parseFloat(formData.pickupLatitude) || 16.8409,
    longitude: parseFloat(formData.pickupLongitude) || 96.1735,
    statusDescription: "Pickup Location Target",
    parcel: {
      destinationLatitude: parseFloat(formData.deliveryLatitude) || 16.7759,
      destinationLongitude: parseFloat(formData.deliveryLongitude) || 96.1596,
      deliveryAddress: cleanAddress(formData.deliveryAddress) || "Delivery Target Point"
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 text-left">
      <div className="mb-6 border-b border-slate-100 pb-4">
        <h1 className="text-xl font-bold text-slate-900 md:text-2xl">Create New Order</h1>
        <p className="text-sm text-slate-500 mt-1">Fill in the specifications to request a courier delivery.</p>
      </div>

      {apiError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-status-cancelled text-sm rounded-xl font-medium flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: FORM INPUTS */}
        <form onSubmit={handleSubmit} noValidate className="space-y-6 lg:col-span-7">
          
          {/* DELIVERY TYPE SELECTION */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-50 pb-2">
              <Compass className="w-5 h-5 text-brand-default shrink-0" />
              Choose Delivery Scope
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleDeliveryTypeChange('intra-city')}
                className={`py-3 px-4 rounded-xl border font-bold text-sm transition-all duration-150 cursor-pointer flex items-center justify-center gap-2 ${
                  formData.deliveryType === 'intra-city'
                    ? 'border-brand-default bg-blue-50/50 text-brand-default shadow-xs'
                    : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                }`}
              >
                <Bike className="w-4 h-4" /> Inner-City
              </button>
              <button
                type="button"
                onClick={() => handleDeliveryTypeChange('inter-city')}
                className={`py-3 px-4 rounded-xl border font-bold text-sm transition-all duration-150 cursor-pointer flex items-center justify-center gap-2 ${
                  formData.deliveryType === 'inter-city'
                    ? 'border-orange-500 bg-orange-50/50 text-orange-700 shadow-xs'
                    : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                }`}
              >
                <Bus className="w-4 h-4" /> Outer-City
              </button>
            </div>
          </div>

          {/* SECTION 1: PARCEL SPECIFICATION */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-50 pb-2">
              <Package className="w-5 h-5 text-brand-default shrink-0" />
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
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-50 pb-2">
              <MapPin className="w-5 h-5 text-brand-default shrink-0" />
              Pickup Details
            </h2>
            <div className="space-y-4">
              <div>
                <Input
                  label="Pickup Full Address"
                  type="text"
                  name="pickupAddress"
                  value={formData.pickupAddress}
                  onChange={handleChange}
                  placeholder="No. 123, Pyay Road, Kamayut Township"
                  error={errors.pickupAddress}
                  disabled={isSubmitting}
                  required
                />
              </div>
              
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
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-50 pb-2">
              <UserPlus className="w-5 h-5 text-brand-default shrink-0" />
              Drop-off Details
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

              {formData.deliveryType === 'inter-city' && (
                <div>
                  <label htmlFor="targetCityCode" className="text-sm font-medium text-slate-800 block mb-1.5">
                    Destination Region / City
                  </label>
                  <select
                    id="targetCityCode"
                    name="targetCityCode"
                    value={formData.targetCityCode}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="w-full font-sans text-sm px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none transition-all duration-200 focus:border-brand-default"
                  >
                    {INTER_CITY_RATES.map((city) => (
                      <option key={city.code} value={city.code}>
                        {city.name} ({city.rate.toLocaleString()} MMK Base)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <Input
                  label="Delivery Full Address"
                  type="text"
                  name="deliveryAddress"
                  value={formData.deliveryAddress}
                  onChange={handleChange}
                  placeholder="Bogyoke Aung San Road, Latha Township"
                  error={errors.deliveryAddress}
                  disabled={isSubmitting}
                  required
                />
              </div>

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

          {/* SECTION 4: PARCEL WEIGHT */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <h2 className="text-base font-semibold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-50 pb-2">
              <Scale className="w-5 h-5 text-brand-default shrink-0" />
              Delivery Specifications
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="weightCategory" className="text-sm font-medium text-slate-800 block mb-1.5">
                  Parcel Weight Class
                </label>
                <select
                  id="weightCategory"
                  name="weightCategory"
                  value={formData.weightCategory}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className="w-full font-sans text-sm px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 outline-none transition-all duration-200 focus:border-brand-default"
                >
                  <option value="light">Light Weight (Under 1kg) [+0 MMK]</option>
                  <option value="medium">Medium Weight (1kg - 5kg) [+700 MMK]</option>
                  <option value="heavy">Heavy Weight (5.1kg - 15kg) [+1,500 MMK]</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-800 block mb-1.5">
                  Delivery Priority Method
                </label>
                <div className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-orange-200 bg-orange-50/50 text-amber-800 font-bold text-sm">
                  <span className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse"></span>
                    {formData.deliveryType === 'intra-city' ? 'Express City Delivery' : 'Express Inter-City Delivery'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 5: TERMS AND POLICY CHECKBOX */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex items-start gap-3">
              <input
                id="termsCheckbox"
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => {
                  setAgreedToTerms(e.target.checked);
                  if (errors.terms) setErrors(prev => ({ ...prev, terms: '' }));
                }}
                disabled={isSubmitting}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-default focus:ring-brand-default/20 cursor-pointer"
              />
              <label htmlFor="termsCheckbox" className="text-xs text-slate-600 leading-relaxed cursor-pointer select-none">
                I agree to the <span className="text-amber-600 font-semibold hover:underline">Terms of Service</span> and <span className="text-amber-600 font-semibold hover:underline">Privacy Policy</span>. I confirm that all parcel specifications and location coordinates provided above are accurate.
              </label>
            </div>
            {errors.terms && (
              <p className="text-red-500 text-[11px] font-medium pl-7">{errors.terms}</p>
            )}
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Submit Order Request
            </Button>
          </div>
        </form>

        {/* RIGHT COLUMN: DYNAMIC PRICE ESTIMATOR & LIVE ROUTE PREVIEW */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
          
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2 pb-2 border-b border-slate-50">
              <Calculator className="w-4 h-4 text-brand-default shrink-0" />
              Price Estimation Summary
            </h3>
            <div className="space-y-2 text-xs text-slate-600 mb-4">
              <div className="flex justify-between">
                <span>Delivery Scope:</span>
                <span className={`font-semibold flex items-center gap-1 ${formData.deliveryType === 'intra-city' ? 'text-blue-600' : 'text-orange-600'}`}>
                  {formData.deliveryType === 'intra-city' ? 'Inner-City Express' : 'Outer-City Express'}
                </span>
              </div>
              
              <div className="flex justify-between">
                {formData.deliveryType === 'intra-city' ? (
                  <>
                    <span>Distance ({distanceKM} km):</span>
                    <span className="font-semibold text-slate-800">
                      {(distanceKM * 90).toLocaleString()} MMK
                    </span>
                  </>
                ) : (
                  <>
                    <span>Outer-city Base ({selectedCityDetails?.name || 'Flat Rate'}):</span>
                    <span className="font-semibold text-slate-800">
                      {(selectedCityDetails?.rate || 4000).toLocaleString()} MMK
                    </span>
                  </>
                )}
              </div>

              <div className="flex justify-between">
                <span>Weight Surcharge:</span>
                <span className="font-semibold text-slate-800">
                  {formData.weightCategory === 'medium' ? '700' : formData.weightCategory === 'heavy' ? '1,500' : '0'} MMK
                </span>
              </div>
              
              <div className="border-t border-dashed border-slate-100 pt-2 flex justify-between text-sm font-bold text-slate-900 mt-2">
                <span>Estimated Cost:</span>
                <span className="text-brand-default text-base font-extrabold flex items-center gap-1">
                  {expressDeliveryFee.toLocaleString()} MMK
                </span> 
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
              <Map className="w-4 h-4 text-brand-default shrink-0" />
              Live Route Preview
            </h3>
            <MapView trackingData={mapPreviewData} height="320px" />
          </div>

        </div>

      </div>

      <InvoiceModal 
        isOpen={showInvoice} 
        onClose={handleCloseInvoice} 
        invoiceData={createdInvoiceData}
      />
    </div>
  );
};

export default CreateOrder;