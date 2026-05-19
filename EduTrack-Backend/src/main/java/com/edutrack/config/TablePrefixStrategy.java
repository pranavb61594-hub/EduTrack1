package com.edutrack.config;

import org.hibernate.boot.model.naming.Identifier;
import org.hibernate.boot.model.naming.PhysicalNamingStrategyStandardImpl;
import org.hibernate.engine.jdbc.env.spi.JdbcEnvironment;
import org.springframework.context.annotation.Configuration;

@Configuration
public class TablePrefixStrategy extends PhysicalNamingStrategyStandardImpl {
    @Override
    public Identifier toPhysicalTableName(Identifier name, JdbcEnvironment context) {
        if (name == null) return null;
        String prefix = "vtu_";
        // To avoid double prefixing if something is already named vtu_
        if (name.getText().startsWith(prefix)) {
            return name;
        }
        return new Identifier(prefix + name.getText(), name.isQuoted());
    }
}
