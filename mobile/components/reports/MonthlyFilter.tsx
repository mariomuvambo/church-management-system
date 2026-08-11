import { View, StyleSheet } from "react-native";

import { Picker } from "@react-native-picker/picker";

type Props = {

  month:number;

  year:number;

  onMonthChange:(value:number)=>void;

  onYearChange:(value:number)=>void;

};


export default function MonthlyFilter({

  month,

  year,

  onMonthChange,

  onYearChange,

}:Props){

  return (

    <View style={styles.container}>


      <Picker

        selectedValue={month}

        onValueChange={onMonthChange}

        style={styles.picker}

      >

        <Picker.Item label="Janeiro" value={1}/>

        <Picker.Item label="Fevereiro" value={2}/>

        <Picker.Item label="Março" value={3}/>

        <Picker.Item label="Abril" value={4}/>

        <Picker.Item label="Maio" value={5}/>

        <Picker.Item label="Junho" value={6}/>

        <Picker.Item label="Julho" value={7}/>

        <Picker.Item label="Agosto" value={8}/>

        <Picker.Item label="Setembro" value={9}/>

        <Picker.Item label="Outubro" value={10}/>

        <Picker.Item label="Novembro" value={11}/>

        <Picker.Item label="Dezembro" value={12}/>

      </Picker>


      <Picker

        selectedValue={year}

        onValueChange={onYearChange}

        style={styles.picker}

      >

        <Picker.Item label="2025" value={2025}/>

        <Picker.Item label="2026" value={2026}/>

        <Picker.Item label="2027" value={2027}/>


      </Picker>


    </View>

  );

}



const styles = StyleSheet.create({

 container:{

   gap:10,

   marginBottom:20,

 },

 picker:{

   backgroundColor:"#fff",

   borderRadius:12,

 },


});