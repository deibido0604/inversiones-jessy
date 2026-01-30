import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useDropzone } from "react-dropzone";
import { createTicket } from "../api/ticketApi";

// Componentes de íconos locales (sin dependencia externa)
const XMarkIcon = ({ className = "h-5 w-5" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    viewBox="0 0 24 24" 
    strokeWidth={1.5} 
    stroke="currentColor" 
    className={className}
  >
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      d="M6 18L18 6M6 6l12 12" 
    />
  </svg>
);

const PhotoIcon = ({ className = "h-10 w-10" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    fill="none" 
    viewBox="0 0 24 24" 
    strokeWidth={1.5} 
    stroke="currentColor" 
    className={className}
  >
    <path 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" 
    />
  </svg>
);

const schema = yup.object().shape({
  fullName: yup.string().required("El nombre completo es obligatorio"),
  phone: yup.string().required("El teléfono es obligatorio"),
  image: yup.mixed().required("La imagen es obligatoria"),
});

export default function TicketForm() {
  const [message, setMessage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef(null);
  
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting }, reset } = useForm({
    resolver: yupResolver(schema),
  });

  const onDrop = (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    const file = acceptedFiles[0];
    
    // Validar tamaño (5MB máximo)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setMessage({
        type: "warning",
        text: "La imagen debe ser menor a 5MB"
      });
      return;
    }
    
    // Mostrar vista previa
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result;
      setValue("image", base64);
      setPreview(base64);
      setFileName(file.name);
      setMessage(null);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result;
      setValue("image", base64);
      setPreview(base64);
      setFileName(file.name);
      setMessage(null);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setValue("image", null);
    setPreview(null);
    setFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setMessage(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false,
    maxSize: 5 * 1024 * 1024,
  });

  const onSubmit = async (data) => {
    try {
      setMessage({
        type: "info",
        text: "Enviando tu comprobante..."
      });
      
      await createTicket(data);
      
      // ÉXITO - Solo mensaje genérico
      setMessage({
        type: "success",
        text: "✅ ¡Comprobante enviado correctamente!"
      });
      
      // Resetear formulario después de 3 segundos
      setTimeout(() => {
        reset();
        setPreview(null);
        setFileName("");
        setMessage(null);
      }, 3000);
      
    } catch (err) {
      // ERROR - Solo mensaje genérico
      setMessage({
        type: "error",
        text: "❌ Error al enviar el comprobante. Intenta nuevamente."
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white p-4">
      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-2 text-blue-700">Inversiones Jessy</h2>
        <p className="text-center text-gray-600 mb-6 text-sm">
          Sube tu comprobante para participar
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

          {/* Nombre completo */}
          <div>
            <label className="block font-medium mb-1 text-sm">Nombre completo:</label>
            <input
              {...register("fullName")}
              className="w-full border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Juan Pérez"
            />
            <p className="text-red-500 text-xs mt-1">{errors.fullName?.message}</p>
          </div>

          {/* Teléfono */}
          <div>
            <label className="block font-medium mb-1 text-sm">Teléfono:</label>
            <input
              {...register("phone")}
              className="w-full border border-gray-300 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="+504 9999-9999"
            />
            <p className="text-red-500 text-xs mt-1">{errors.phone?.message}</p>
          </div>

          {/* Imagen con vista previa */}
          <div>
            <label className="block font-medium mb-1 text-sm">Comprobante de pago:</label>
            
            {preview ? (
              <div className="relative mb-3">
                <div className="border rounded-lg p-3 bg-gray-50">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-gray-600 truncate">
                      {fileName}
                    </span>
                    <button
                      type="button"
                      onClick={removeImage}
                      className="text-red-500 hover:text-red-700"
                      title="Eliminar imagen"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex justify-center">
                    <img 
                      src={preview} 
                      alt="Vista previa del comprobante" 
                      className="max-h-32 rounded-md object-contain"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="mb-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  className="hidden"
                  id="file-input"
                />
              </div>
            )}

            {!preview && (
              <div
                {...getRootProps()}
                className={`w-full h-28 border-2 border-dashed rounded-md flex flex-col items-center justify-center cursor-pointer transition-colors
                  ${isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-blue-400 hover:bg-blue-50"}`}
              >
                <input {...getInputProps()} onChange={handleFileChange} />
                
                <div className="text-center p-3">
                  <PhotoIcon className="h-8 w-8 text-gray-400 mx-auto mb-1" />
                  {isDragActive ? (
                    <p className="text-blue-500 font-medium text-sm">Suelta la imagen aquí</p>
                  ) : (
                    <>
                      <p className="text-gray-600 text-sm">
                        <span className="text-blue-500 font-medium">Click para buscar</span> o arrastra
                      </p>
                      <p className="text-xs text-gray-400 mt-1">JPG, PNG hasta 5MB</p>
                    </>
                  )}
                </div>
              </div>
            )}
            
            <p className="text-red-500 text-xs mt-1">{errors.image?.message}</p>
          </div>

          {/* Botón */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full font-bold py-2 px-4 rounded-md transition-colors text-sm ${
              isSubmitting 
                ? "bg-blue-400 cursor-not-allowed" 
                : "bg-blue-500 hover:bg-blue-600"
            } text-white`}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Enviando...
              </span>
            ) : (
              "Enviar Comprobante"
            )}
          </button>

          {/* Mensajes SIMPLES */}
          {message && (
            <div className={`p-3 rounded-md text-center text-sm ${
              message.type === "success" 
                ? "bg-green-50 text-green-700 border border-green-200" 
                : message.type === "error"
                ? "bg-red-50 text-red-700 border border-red-200"
                : message.type === "warning"
                ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                : "bg-blue-50 text-blue-700 border border-blue-200"
            }`}>
              {message.text}
            </div>
          )}
        </form>

        {/* Información simple abajo */}
        <div className="mt-6 pt-5 border-t border-gray-200">
          <div className="text-center text-xs text-gray-500 space-y-1">
            <p>Tu comprobante será revisado en las próximas horas</p>
            <p>Te contactaremos vía WhatsApp si es aprobado</p>
          </div>
        </div>
      </div>
    </div>
  );
}