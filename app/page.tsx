"use client"; // This is a client component
import {useEffect, useState, FormEvent} from 'react';
import { supabase } from "@/lib/supabase";
import toast, { Toaster } from 'react-hot-toast';
import Swal from 'sweetalert2';
import "sweetalert2/dist/sweetalert2.min.css";

// Define the Student interface
interface Student {
    id?: string, // Optional for new entries
    name: string,
    email: string,
    phone_number: string,
    gender: string,
}

export default function Home() {
    const [students, setStudents] = useState<Student[]>([]);
    const [form, setForm] = useState<Student>({
        name: '',
        email: '',
        phone_number: '',
        gender: 'Male',
    });
     const [editId, setEditId] = useState<string | null>(null);

     

      // handle form submission
      async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        console.log(form);
        
        if(editId){
        const { error } = await supabase.from<Student>('students').update(form).eq("id", editId);
         if(error){
        toast.error(`Error updating student: ${error.message}`);
       } else {
        toast.success('Student updated successfully!');
       }
        }else{
       const { error } = await supabase.from<Student>('students').insert([form]);
       if(error){
        toast.error(`Error adding student: ${error.message}`);
       } else {
        toast.success('Student added successfully!');
        fetchStudents();
       }
        }
       
        fetchStudents();
      }
      
      //Fetch students Data
  async function fetchStudents() {
    const { data, error } = await supabase.from("students").select("*");
    if (error) {
      toast.error(`Error fetching students: ${error.message}`);
    } else {
    console.log(data);
      setStudents(data || []);
    }
  }
   useEffect(() => {
  (async () => {
    await fetchStudents();
  })();
}, []);
  
    // Handle Student Edit
    function handleStudentEdit(student: Student) {

        setForm(student);
        if(student.id){
            setEditId(student.id);
        }

    }

    // Handle Student Delete
    async function handleStudentDelete(id: string) {
      
     const result = await Swal.fire({
         title: "Are you sure?",
         text: "You won't be able to revert this!",
         icon: "warning",
         showCancelButton: true,
         confirmButtonColor: "#3085d6",
         cancelButtonColor: "#d33",
         confirmButtonText: "Yes, delete it!"
     })

     if(result.isConfirmed){
       const { error } = await supabase.from<Student>('students').delete().eq("id", id);
       if(error){
        toast.error(`Error deleting student: ${error.message}`);
       } else {
        toast.success('Student deleted successfully!');
        fetchStudents();
       }
     }
    }

    return (
        <>
           <div className="container my-5">
                <Toaster /> 
             <h3 className="mb-4">Student Management</h3>
              <div className="row">
                {/** Left Side Form */}
                 <div className="col-md-4">
                     <div className="card mb-4">
                        <div className="card-body">
                            <form onSubmit={handleFormSubmit}>
                               <div className="mb-3">
                                    <label  className="form-label">Name</label>
                                    <input type="text" value={form.name} onChange={ (event) => setForm({
                                       ...form,
                                        name: event.target.value
                                    } ) } className="form-control" />
                               </div>
                                <div className="mb-3">
                                    <label  className="form-label">Email</label>
                                    <input type="email" value={form.email} onChange={ (event) => setForm({
                                       ...form,
                                        email: event.target.value
                                    } ) } className="form-control" />
                               </div>
                                <div className="mb-3">
                                    <label  className="form-label">Phone Number</label>
                                    <input type="text" value={form.phone_number} onChange={ (event) => setForm({
                                       ...form,
                                        phone_number: event.target.value
                                    } ) } className="form-control" />
                               </div>
                                <div className="mb-3">
                                    <label  className="form-label">Gender</label>
                                    <select className="form-select"  value={form.gender} onChange={ (event) => setForm({
                                       ...form,
                                       gender: event.target.value
                                    })}>
                                       <option value="male">Male</option>
                                       <option value="female">Female</option>
                                    </select>
                               </div>

                               <button className="btn btn-primary w-100" >{editId ? "Update" : "Add"}</button> 
                           </form>
                        </div>
                     </div>
                 </div>

                 {/** Right Side Form */}
                    <div className="col-md-8">
                        <div className="table-responsive">
                            <table className="table table-bordered">
                             <thead className="table-light">
                                 <tr>
 
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone Number</th>
                                <th>Gender</th>
                                <th>Action</th>
                                </tr>
                                </thead>  
                                <tbody>
                                    {
                                        students.map((singleStudent) => (
                                            <tr key={singleStudent.id}>
                                                <td>{singleStudent.name}</td>
                                                <td>{singleStudent.email}</td>
                                                <td>{singleStudent.phone_number}</td>
                                                <td>{singleStudent.gender}</td>
                                                <td>
                                                    <button className="btn btn-warning btn-sm me-2" onClick={() => handleStudentEdit(singleStudent)}>Edit</button>
                                                    <button className="btn btn-danger btn-sm me-2" onClick={() => singleStudent.id && handleStudentDelete(singleStudent.id)}>Delete</button>
                                                </td>
                                            </tr>
                                        ))
                                    }
            
                                </tbody>
                            </table>
                        </div>
                    </div>
              </div>
           </div>
        </>
    )
}
