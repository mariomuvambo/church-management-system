import React from "react";

import {
  TextInput,
  StyleSheet,
} from "react-native";

import Colors from "../../theme/colors";
import Radius from "../../theme/radius";
import Spacing from "../../theme/spacing";
import Typography from "../../theme/typography";

type Props = {

  placeholder: string;

  value: string;

  onChangeText: (text: string) => void;

};

export default function SearchInput({

  placeholder,

  value,

  onChangeText,

}: Props) {

  return (

    <TextInput

      placeholder={placeholder}

      placeholderTextColor={Colors.gray400}

      value={value}

      onChangeText={onChangeText}

      style={styles.input}

    />

  );

}

const styles = StyleSheet.create({

  input: {

    backgroundColor: Colors.white,

    paddingHorizontal: Spacing.lg,

    paddingVertical: 14,

    borderRadius: Radius.lg,

    fontSize: Typography.body,

    marginBottom: Spacing.lg,

  }

});